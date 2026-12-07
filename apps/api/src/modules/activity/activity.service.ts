import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";

/**
 * Trilha de atividade por agregado. Imutável por desenho: nunca há update nem
 * delete — o registro é a evidência de "quem fez o quê, quando".
 */
@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  /** Timeline de uma tarefa, incluindo comentários e eventos do outbox. */
  async forTask(workspaceId: string, taskId: string, take = 50) {
    const task = await this.prisma.task.findFirst({ where: { id: taskId, workspaceId }, select: { id: true } });
    if (!task) return [];

    return this.prisma.activityLog.findMany({
      where: { workspaceId, taskId },
      include: { actor: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
      take,
    });
  }

  /** Feed do workspace, opcionalmente filtrado por tipo de entidade. */
  async feed(workspaceId: string, filters: { entityType?: string; actorId?: string; take?: number }) {
    return this.prisma.activityLog.findMany({
      where: {
        workspaceId,
        ...(filters.entityType ? { entityType: filters.entityType } : {}),
        ...(filters.actorId ? { actorId: filters.actorId } : {}),
      },
      include: {
        actor: { select: { id: true, name: true, avatarUrl: true } },
        task: { select: { id: true, key: true, title: true, projectId: true } },
      },
      orderBy: { createdAt: "desc" },
      take: Math.min(filters.take ?? 100, 200),
    });
  }
}
