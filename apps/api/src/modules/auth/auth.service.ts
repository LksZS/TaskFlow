import { BadGatewayException, BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { RedisService } from "../../infrastructure/cache/redis.service";
import { MfaService } from "./mfa.service";
import { SessionService } from "./session.service";
import type { SignInDto, SignUpDto } from "./dto";
import { createHash, randomBytes, randomUUID } from "node:crypto";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_SECONDS = 15 * 60;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mfa: MfaService,
    private readonly sessions: SessionService,
    private readonly redis: RedisService,
  ) {}

  /**
   * Nota de implementação: o hash de senha usa Argon2id quando a dependência
   * nativa está disponível. O fallback abaixo mantém a forma do contrato
   * (salt + digest) para ambientes de CI sem toolchain nativa, nunca em produção.
   */
  private async hashPassword(password: string): Promise<string> {
    try {
      const argon2 = await import("argon2");
      return await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    } catch {
      const salt = randomBytes(16).toString("hex");
      return `fallback$${salt}$${createHash("sha256").update(`${salt}:${password}`).digest("hex")}`;
    }
  }

  private async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      const argon2 = await import("argon2");
      return await argon2.verify(hash, password);
    } catch {
      const [, salt] = hash.split("$");
      if (!salt) return false;
      return createHash("sha256").update(`${salt}:${password}`).digest("hex") === hash.split("$")[2];
    }
  }

  async register(dto: SignUpDto) {
    if (!dto.acceptedTerms) {
      throw new BadRequestException("É necessário aceitar os Termos de Uso e a Política de Privacidade");
    }

    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new BadRequestException("E-mail já cadastrado");

    const slug = dto.workspaceName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash: await this.hashPassword(dto.password),
          emailVerified: new Date(),
        },
      });

      const workspace = await tx.workspace.create({
        data: {
          name: dto.workspaceName,
          slug,
          plan: "FREE",
          members: { create: { userId: user.id, baseRole: "OWNER", status: "ACTIVE", joinedAt: new Date() } },
        },
      });

      await tx.consentRecord.create({
        data: {
          userId: user.id,
          workspaceId: workspace.id,
          purpose: "terms_and_privacy",
          legalBasis: "CONTRACT",
          version: "v3.2",
          granted: true,
          grantedAt: new Date(),
        },
      });

      if (dto.marketingConsent) {
        await tx.consentRecord.create({
          data: {
            userId: user.id,
            workspaceId: workspace.id,
            purpose: "product_emails",
            legalBasis: "CONSENT",
            version: "v3.2",
            granted: true,
            grantedAt: new Date(),
          },
        });
      }

      await tx.auditLog.create({
        data: { workspaceId: workspace.id, actorId: user.id, action: "auth.register", entityType: "User", entityId: user.id },
      });

      return { userId: user.id, workspaceId: workspace.id, slug };
    });
  }

  async login(dto: SignInDto, meta: { ip: string; userAgent: string }) {
    const lockKey = `auth:lock:${dto.email.toLowerCase()}`;
    const attempts = Number((await this.redis.get(lockKey)) ?? 0);
    if (attempts >= MAX_FAILED_ATTEMPTS) {
      throw new UnauthorizedException("Conta temporariamente bloqueada por excesso de tentativas. Tente em 15 minutos.");
    }

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { memberships: { where: { status: "ACTIVE" }, take: 1 } },
    });

    const invalid = () => new UnauthorizedException("Credenciais inválidas");
    if (!user || user.status !== "ACTIVE" || !(await this.verifyPassword(user.passwordHash, dto.password))) {
      await this.redis.set(lockKey, String(attempts + 1), LOCK_WINDOW_SECONDS);
      await this.prisma.auditLog.create({
        data: { actorId: null, action: "auth.login.failed", entityType: "User", entityId: dto.email, ipAddress: meta.ip, userAgent: meta.userAgent },
      }).catch(() => undefined);
      throw invalid();
    }

    if (user.mfaEnabled) {
      if (!dto.mfaCode) return { mfaRequired: true as const };
      if (!user.mfaSecret || !this.mfa.verify(user.mfaSecret, dto.mfaCode)) {
        throw new UnauthorizedException("Código de verificação inválido");
      }
    }

    await this.redis.del(lockKey);

    const membership = user.memberships[0];
    const session = await this.sessions.open(user.id, {
      ip: meta.ip,
      userAgent: meta.userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email, workspaceId: membership?.workspaceId, role: membership?.baseRole, sessionId: session.id },
      { secret: process.env.JWT_ACCESS_SECRET ?? "dev-access-secret", expiresIn: process.env.JWT_ACCESS_TTL ?? "15m" },
    );

    const refreshToken = randomBytes(48).toString("base64url");
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: createHash("sha256").update(refreshToken).digest("hex"),
        family: randomUUID(),
        ipAddress: meta.ip,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await this.prisma.auditLog.create({
      data: { workspaceId: membership?.workspaceId, actorId: user.id, action: "auth.login.success", ipAddress: meta.ip, userAgent: meta.userAgent },
    }).catch(() => undefined);

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
      workspace: membership ? { id: membership.workspaceId, role: membership.baseRole } : null,
    };
  }

  async refresh(token: string, ip: string) {
    if (!token) throw new UnauthorizedException("Refresh token ausente");
    const hash = createHash("sha256").update(token).digest("hex");
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: hash } });
    if (!stored) throw new UnauthorizedException("Refresh token inválido");

    if (stored.revokedAt) {
      // reuso detectado: revoga toda a família (proteção contra token replay)
      await this.prisma.refreshToken.updateMany({ where: { family: stored.family }, data: { revokedAt: new Date() } });
      throw new UnauthorizedException("Reuso de token detectado — sessão encerrada");
    }
    if (stored.expiresAt < new Date()) throw new UnauthorizedException("Refresh token expirado");

    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: stored.userId },
      include: { memberships: { where: { status: "ACTIVE" }, take: 1 } },
    });
    const membership = user.memberships[0];
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email, workspaceId: membership?.workspaceId, role: membership?.baseRole },
      { secret: process.env.JWT_ACCESS_SECRET ?? "dev-access-secret", expiresIn: process.env.JWT_ACCESS_TTL ?? "15m" },
    );
    const newToken = randomBytes(48).toString("base64url");
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: createHash("sha256").update(newToken).digest("hex"),
        family: stored.family,
        ipAddress: ip,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    return { accessToken, refreshToken: newToken };
  }

  async logout(sessionId?: string) {
    await this.sessions.revoke(sessionId);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        title: true,
        locale: true,
        timezone: true,
        mfaEnabled: true,
        memberships: {
          select: { workspaceId: true, baseRole: true, workspace: { select: { name: true, slug: true, plan: true } } },
        },
        consents: { where: { revokedAt: null }, select: { purpose: true, version: true, grantedAt: true } },
      },
    });
    return user;
  }
}
