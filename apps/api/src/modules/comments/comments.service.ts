import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { RealtimeGateway } from "../../infrastructure/realtime/realtime.gateway";
import type { CreateCommentDto, UpdateCommentDto } from "./dto";

/**
 * Comentários disparam `comment.created` no outbox — o worker resolve menções
 * e envia notificação + e-mail; o gateway propaga para quem está no board.
 */
@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async list(workspaceId: string, taskId: string) {
    await this.assertTask(workspaceId, taskId);
    return this.prisma.taskComment.findMany({
      where: { taskId, deletedAt: null },
      include: { author: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  async create(userId: string, workspaceId: string, role: WorkspaceRole, taskId: string, dto: CreateCommentDto) {
    if (!can(role, "comment:create")) throw new ForbiddenException("Papel sem permissão para comentar");
    const task = await this.assertTask(workspaceId, taskId);

    const comment = await this.prisma.withOutbox(
      workspaceId,
      {
        type: "comment.created",
        aggregate: "TaskComment",
        aggregateId: taskId,
        payload: { taskId, key: task.key, title: task.title, mentions: dto.mentions ?? [], projectId: task.projectId },
      },
      async (tx) =>
        (tx as never as { taskComment: { create: (a: unknown) => Promise<unknown> } }).taskComment.create({
          data: { taskId, authorId: userId, body: dto.body, mentions: dto.mentions ?? [] },
          include: { author: { select: { id: true, name: true, avatarUrl: true } } },
        }),
    );

    this.realtime.emitToWorkspace(workspaceId, "comment:created", { taskId, comment });
    return comment;
  }

  async update(userId: string, workspaceId: string, role: WorkspaceRole, id: string, dto: UpdateCommentDto) {
    const comment = await this.prisma.taskComment.findFirst({
      where: { id, task: { workspaceId } },
      select: { id: true, authorId: true },
    });
    if (!comment) throw new NotFoundException("Comentário não encontrado neste workspace");
    if (comment.authorId !== userId && !can(role, "comment:moderate")) {
      throw new ForbiddenException("Você só pode editar seus próprios comentários");
    }
    return this.prisma.taskComment.update({ where: { id }, data: { body: dto.body, editedAt: new Date() } });
  }

  /** Soft delete preserva a trilha de auditoria e o contexto da conversa. */
  async remove(userId: string, workspaceId: string, role: WorkspaceRole, id: string) {
    const comment = await this.prisma.taskComment.findFirst({
      where: { id, task: { workspaceId } },
      select: { id: true, authorId: true },
    });
    if (!comment) throw new NotFoundException("Comentário não encontrado neste workspace");
    if (comment.authorId !== userId && !can(role, "comment:moderate")) {
      throw new ForbiddenException("Você só pode excluir seus próprios comentários");
    }
    await this.prisma.taskComment.update({ where: { id }, data: { deletedAt: new Date() } });
    return { deleted: true, id };
  }

  private async assertTask(workspaceId: string, taskId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId, deletedAt: null },
      select: { id: true, key: true, title: true, projectId: true },
    });
    if (!task) throw new NotFoundException("Tarefa não encontrada neste workspace");
    return task;
  }
}
