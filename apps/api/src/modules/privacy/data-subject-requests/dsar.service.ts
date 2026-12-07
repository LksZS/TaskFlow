import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma.service";
import { RedisService } from "../../../infrastructure/cache/redis.service";
import type { CreatePrivacyRequestDto } from "../dto";

const SLA_DAYS = 15;

/**
 * Direitos do titular (LGPD art. 18).
 * Protocolo único, SLA de 15 dias, verificação de identidade obrigatória
 * para operações de exclusão/anonimização e trilha de auditoria completa.
 */
@Injectable()
export class DsarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private async nextProtocol(): Promise<string> {
    const year = new Date().getFullYear();
    const seq = await this.redis.get(`dsar:seq:${year}`);
    const next = Number(seq ?? 40) + 1;
    await this.redis.set(`dsar:seq:${year}`, String(next), 365 * 86400);
    return `DSAR-${year}-${String(next).padStart(4, "0")}`;
  }

  async create(userId: string, workspaceId: string | undefined, dto: CreatePrivacyRequestDto, meta: { ip: string }) {
    const protocol = await this.nextProtocol();
    const slaDeadline = new Date(Date.now() + SLA_DAYS * 86400000);

    const request = await this.prisma.privacyRequest.create({
      data: {
        protocol,
        userId,
        workspaceId,
        right: dto.right,
        scope: dto.scope ?? "ACCOUNT",
        details: dto.details,
        slaDeadline,
      },
    });

    // Exclusão/anonimização exigem verificação reforçada antes de avançar
    if (dto.right === "DELETION" || dto.right === "ANONYMIZATION") {
      await this.prisma.privacyRequest.update({ where: { id: request.id }, data: { status: "IDENTITY_CHECK" } });
    }

    await this.prisma.auditLog.create({
      data: {
        workspaceId,
        actorId: userId,
        action: "privacy.request.created",
        entityType: "PrivacyRequest",
        entityId: request.id,
        after: { protocol, right: dto.right, slaDeadline },
        ipAddress: meta.ip,
      },
    });

    return request;
  }

  list(workspaceId: string) {
    return this.prisma.privacyRequest.findMany({
      where: { OR: [{ workspaceId }, { userId: { not: undefined }, workspaceId: null }] },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { user: { select: { name: true, email: true } } },
    });
  }

  async advance(workspaceId: string, actorId: string, id: string, status: string, resolution?: string) {
    const request = await this.prisma.privacyRequest.findFirst({ where: { id, workspaceId } });
    if (!request) throw new NotFoundException("Solicitação não encontrada");
    if (request.status === "COMPLETED" && status !== "COMPLETED") {
      throw new ForbiddenException("Solicitação já concluída não pode ser reaberta");
    }

    const updated = await this.prisma.privacyRequest.update({
      where: { id },
      data: {
        status,
        resolution,
        completedAt: status === "COMPLETED" ? new Date() : request.completedAt,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        workspaceId,
        actorId,
        action: "privacy.request.updated",
        entityType: "PrivacyRequest",
        entityId: id,
        before: { status: request.status },
        after: { status },
      },
    });

    return updated;
  }

  async metrics(workspaceId: string) {
    const [open, completed, overdue] = await Promise.all([
      this.prisma.privacyRequest.count({ where: { workspaceId, status: { notIn: ["COMPLETED", "REJECTED"] } } }),
      this.prisma.privacyRequest.count({ where: { workspaceId, status: "COMPLETED" } }),
      this.prisma.privacyRequest.count({ where: { workspaceId, status: { notIn: ["COMPLETED", "REJECTED"] }, slaDeadline: { lt: new Date() } } }),
    ]);
    return { open, completed, overdue, slaDays: SLA_DAYS };
  }
}
