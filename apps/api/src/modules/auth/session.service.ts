import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async open(userId: string, meta: { ip: string; userAgent: string; expiresAt: Date }) {
    return this.prisma.session.create({
      data: { userId, ipAddress: meta.ip, userAgent: meta.userAgent, device: this.detect(meta.userAgent), expiresAt: meta.expiresAt },
    });
  }

  async revoke(sessionId?: string) {
    if (!sessionId) return;
    await this.prisma.session.updateMany({ where: { id: sessionId }, data: { revokedAt: new Date() } });
  }

  async activeFor(userId: string) {
    return this.prisma.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastSeenAt: "desc" },
      select: { id: true, device: true, ipAddress: true, lastSeenAt: true, createdAt: true },
    });
  }

  private detect(ua: string) {
    if (/iphone|android/i.test(ua)) return "Mobile";
    if (/ipad|tablet/i.test(ua)) return "Tablet";
    if (/mac os/i.test(ua)) return "macOS";
    if (/windows/i.test(ua)) return "Windows";
    if (/linux/i.test(ua)) return "Linux";
    return "Desconhecido";
  }
}
