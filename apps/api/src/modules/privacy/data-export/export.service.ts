import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma.service";

/**
 * Portabilidade (art. 18, V). O pacote é gerado assincronamente pelo worker,
 * gravado em storage privado com cifragem e um link pré-assinado de 7 dias.
 */
@Injectable()
export class ExportService {
  constructor(private readonly prisma: PrismaService) {}

  async request(userId: string, workspaceId: string | undefined, format: "JSON" | "CSV" = "JSON") {
    const exportRequest = await this.prisma.dataExportRequest.create({
      data: { userId, workspaceId, format, status: "QUEUED", expiresAt: new Date(Date.now() + 7 * 86400000) },
    });

    // evento consumido pelo worker: monta os dados, assina a URL e notifica o titular
    await this.prisma.auditLog.create({
      data: { workspaceId, actorId: userId, action: "privacy.export.requested", entityType: "DataExportRequest", entityId: exportRequest.id },
    });

    return { id: exportRequest.id, status: exportRequest.status, estimateMinutes: 2 };
  }

  list(userId: string) {
    return this.prisma.dataExportRequest.findMany({
      where: { userId },
      orderBy: { requestedAt: "desc" },
      select: { id: true, format: true, status: true, sizeBytes: true, expiresAt: true, requestedAt: true, completedAt: true },
    });
  }

  /** Manifests os dados do titular — chamado pelo worker, nunca exposto cru na API. */
  async collect(userId: string) {
    const [profile, tasks, comments, consents, privacyRequests, sessions] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, title: true, createdAt: true } }),
      this.prisma.task.findMany({ where: { createdById: userId }, select: { key: true, title: true, status: true, createdAt: true } }),
      this.prisma.taskComment.findMany({ where: { authorId: userId }, select: { body: true, createdAt: true } }),
      this.prisma.consentRecord.findMany({ where: { userId }, select: { purpose: true, granted: true, version: true, grantedAt: true, revokedAt: true } }),
      this.prisma.privacyRequest.findMany({ where: { userId }, select: { protocol: true, right: true, status: true, createdAt: true } }),
      this.prisma.session.findMany({ where: { userId }, select: { device: true, ipAddress: true, lastSeenAt: true } }),
    ]);
    return { generatedAt: new Date(), profile, tasks, comments, consents, privacyRequests, sessions };
  }
}
