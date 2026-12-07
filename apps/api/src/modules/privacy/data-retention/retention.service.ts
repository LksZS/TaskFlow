import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma.service";
import type { CreateRetentionPolicyDto } from "../dto";

/**
 * Executor de políticas de retenção — invocado pelo worker diariamente.
 * Cada lote é transacional e registra o descarte no AuditLog.
 */
@Injectable()
export class RetentionService {
  private readonly logger = new Logger(RetentionService.name);

  constructor(private readonly prisma: PrismaService) {}

  list(workspaceId: string) {
    return this.prisma.retentionPolicy.findMany({ where: { OR: [{ workspaceId }, { workspaceId: null }] } });
  }

  create(workspaceId: string, dto: CreateRetentionPolicyDto) {
    return this.prisma.retentionPolicy.create({
      data: { workspaceId, dataCategory: dto.dataCategory, retentionDays: dto.retentionDays, action: dto.action, legalBasis: dto.legalBasis },
    });
  }

  async run(workspaceId: string) {
    const policies = await this.prisma.retentionPolicy.findMany({ where: { workspaceId, enabled: true } });
    const report: { category: string; affected: number; action: string }[] = [];

    for (const policy of policies) {
      const cutoff = new Date(Date.now() - policy.retentionDays * 86400000);
      let affected = 0;

      if (policy.dataCategory === "sessions") {
        const res = await this.prisma.session.deleteMany({ where: { user: { memberships: { some: { workspaceId } } }, expiresAt: { lt: cutoff } } });
        affected = res.count;
      } else if (policy.dataCategory === "audit_logs" && policy.action === "ANONYMIZE") {
        const res = await this.prisma.auditLog.updateMany({
          where: { workspaceId, createdAt: { lt: cutoff }, ipAddress: { not: null } },
          data: { ipAddress: null, userAgent: null },
        });
        affected = res.count;
      } else if (policy.dataCategory === "exports") {
        const res = await this.prisma.dataExportRequest.updateMany({
          where: { workspaceId, requestedAt: { lt: cutoff }, status: { not: "EXPIRED" } },
          data: { status: "EXPIRED", storageKey: null },
        });
        affected = res.count;
      } else if (policy.dataCategory === "notifications") {
        const res = await this.prisma.notification.deleteMany({ where: { workspaceId, createdAt: { lt: cutoff } } });
        affected = res.count;
      }

      await this.prisma.retentionPolicy.update({ where: { id: policy.id }, data: { lastRunAt: new Date() } });
      report.push({ category: policy.dataCategory, affected, action: policy.action });
    }

    await this.prisma.auditLog.create({
      data: { workspaceId, action: "retention.policies.executed", entityType: "RetentionPolicy", entityId: workspaceId, after: { report } },
    });
    this.logger.log(`Políticas de retenção executadas: ${JSON.stringify(report)}`);
    return { executedAt: new Date(), report };
  }
}
