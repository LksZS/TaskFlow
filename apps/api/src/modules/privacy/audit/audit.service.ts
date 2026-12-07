import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: {
    workspaceId?: string;
    actorId?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    before?: unknown;
    after?: unknown;
    ipAddress?: string;
    userAgent?: string;
    requestId?: string;
  }) {
    return this.prisma.auditLog.create({
      data: {
        workspaceId: entry.workspaceId,
        actorId: entry.actorId,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        before: entry.before as object,
        after: entry.after as object,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        requestId: entry.requestId,
      },
    });
  }

  list(workspaceId: string, filters: { action?: string; actorId?: string; take?: number }) {
    return this.prisma.auditLog.findMany({
      where: {
        workspaceId,
        ...(filters.action ? { action: { contains: filters.action } } : {}),
        ...(filters.actorId ? { actorId: filters.actorId } : {}),
      },
      include: { actor: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: filters.take ?? 100,
    });
  }
}
