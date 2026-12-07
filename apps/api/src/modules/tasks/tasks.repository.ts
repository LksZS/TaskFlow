import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";

/**
 * Payloads tipados localmente. Quando `pnpm db:generate` roda com o engine
 * do Prisma, estes equivalem a `Prisma.TaskUncheckedCreateInput` /
 * `Prisma.TaskUncheckedUpdateInput`.
 */
export type TaskCreateData = Record<string, unknown>;
export type TaskUpdateData = Record<string, unknown>;

/**
 * Repositório sempre escopado por workspaceId.
 * Nenhum método aceita consulta sem esse filtro — é a barreira
 * aplicacional do isolamento multi-tenant (além do RLS no banco).
 */
@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(workspaceId: string, filters: { projectId?: string; status?: string; assigneeId?: string }) {
    return this.prisma.task.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        ...(filters.projectId ? { projectId: filters.projectId } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.assigneeId ? { assignees: { some: { userId: filters.assigneeId } } } : {}),
      },
      include: {
        assignees: { select: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        labels: { select: { label: true } },
        _count: { select: { comments: true, attachments: true } },
      },
      orderBy: [{ status: "asc" }, { position: "asc" }],
      take: 200,
    });
  }

  findById(workspaceId: string, id: string) {
    return this.prisma.task.findFirst({
      where: { id, workspaceId, deletedAt: null },
      include: {
        assignees: { include: { user: true } },
        comments: { where: { deletedAt: null }, include: { author: true }, orderBy: { createdAt: "asc" } },
        subtasks: { where: { deletedAt: null } },
        dependencies: { include: { blocking: { select: { id: true, key: true, title: true, status: true } } } },
        checklists: true,
        labels: { include: { label: true } },
      },
    });
  }

  create(data: TaskCreateData) {
    return this.prisma.task.create({ data });
  }

  update(workspaceId: string, id: string, data: TaskUpdateData) {
    return this.prisma.task.updateMany({ where: { id, workspaceId }, data });
  }

  softDelete(workspaceId: string, id: string) {
    return this.prisma.task.updateMany({ where: { id, workspaceId }, data: { deletedAt: new Date() } });
  }

  countByStatus(workspaceId: string) {
    return this.prisma.task.groupBy({
      by: ["status"],
      where: { workspaceId, deletedAt: null },
      _count: { _all: true },
    });
  }
}
