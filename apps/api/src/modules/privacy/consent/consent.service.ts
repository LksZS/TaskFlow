import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma.service";
import type { CreateConsentDto } from "../dto";

@Injectable()
export class ConsentService {
  constructor(private readonly prisma: PrismaService) {}

  listFor(userId: string) {
    return this.prisma.consentRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      distinct: ["purpose"],
    });
  }

  /** Nunca sobrescreve: cada concessão/revogação gera um novo registro versionado. */
  async record(userId: string, workspaceId: string | undefined, dto: CreateConsentDto, meta: { ip: string; userAgent: string }) {
    const previous = await this.prisma.consentRecord.findFirst({
      where: { userId, purpose: dto.purpose, revokedAt: null },
      orderBy: { createdAt: "desc" },
    });
    if (previous && previous.granted && !dto.granted) {
      await this.prisma.consentRecord.update({ where: { id: previous.id }, data: { revokedAt: new Date(), granted: false } });
    }
    return this.prisma.consentRecord.create({
      data: {
        userId,
        workspaceId,
        purpose: dto.purpose,
        legalBasis: dto.legalBasis ?? "CONSENT",
        version: dto.version,
        granted: dto.granted,
        grantedAt: dto.granted ? new Date() : null,
        ipAddress: meta.ip,
        userAgent: meta.userAgent,
      },
    });
  }
}
