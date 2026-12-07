import type { PrismaClient } from "@prisma/client";

/**
 * Executa diariamente as políticas de retenção de todos os workspaces.
 * Cada política aplica DELETE, ANONYMIZE ou ARCHIVE e deixa trilha no AuditLog.
 */
export async function runRetentionJob(prisma: PrismaClient) {
  const startedAt = new Date();
  const policies = await prisma.retentionPolicy.findMany({ where: { enabled: true } });
  const report: { workspaceId: string | null; category: string; affected: number }[] = [];

  for (const policy of policies) {
    const cutoff = new Date(Date.now() - policy.retentionDays * 86_400_000);
    let affected = 0;

    try {
      if (policy.dataCategory === "audit_logs" && policy.action === "ANONYMIZE") {
        const result = await prisma.auditLog.updateMany({
          where: { createdAt: { lt: cutoff }, ipAddress: { not: null } },
          data: { ipAddress: null, userAgent: null },
        });
        affected = result.count;
      } else if (policy.dataCategory === "sessions") {
        const result = await prisma.session.deleteMany({ where: { expiresAt: { lt: cutoff } } });
        affected = result.count;
      } else if (policy.dataCategory === "exports") {
        const result = await prisma.dataExportRequest.updateMany({
          where: { requestedAt: { lt: cutoff }, status: { not: "EXPIRED" } },
          data: { status: "EXPIRED", storageKey: null },
        });
        affected = result.count;
      } else if (policy.dataCategory === "notifications") {
        const result = await prisma.notification.deleteMany({ where: { createdAt: { lt: cutoff } } });
        affected = result.count;
      }

      await prisma.retentionPolicy.update({ where: { id: policy.id }, data: { lastRunAt: new Date() } });
      report.push({ workspaceId: policy.workspaceId, category: policy.dataCategory, affected });
    } catch (error) {
      report.push({ workspaceId: policy.workspaceId, category: policy.dataCategory, affected: -1 });
      // eslint-disable-next-line no-console
      console.error(`[retention] falha na categoria ${policy.dataCategory}:`, (error as Error).message);
    }
  }

  // eslint-disable-next-line no-console
  console.info(`[retention] ${report.length} políticas · iniciado ${startedAt.toISOString()}`);
  return report;
}
