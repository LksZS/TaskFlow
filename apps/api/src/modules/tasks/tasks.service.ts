import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { RealtimeGateway } from "../../infrastructure/realtime/realtime.gateway";
import { TasksRepository } from "./tasks.repository";
import type { CreateTaskDto, UpdateTaskDto } from "./dto";

@Injectable()
export class TasksService {
  constructor(
    private readonly repo: TasksRepository,
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  list(workspaceId: string, filters: { projectId?: string; status?: string; assigneeId?: string }) {
    return this.repo.list(workspaceId, filters);
  }

  async findOne(workspaceId: string, id: string) {
    const task = await this.repo.findById(workspaceId, id);
    if (!task) throw new NotFoundException("Tarefa não encontrada neste workspace");
    return task;
  }

  /**
   * Cria a tarefa + evento `task.created` na mesma transação (Transactional
   * Outbox). O worker consome o evento para notificar responsáveis e o
   * Socket.IO propaga a atualização para os usuários conectados.
   */
  async create(userId: string, workspaceId: string, role: WorkspaceRole, dto: CreateTaskDto) {
    if (!can(role, "task:create")) throw new ForbiddenException("Papel sem permissão para criar tarefas");

    const list = await this.prisma.taskList.findFirst({
      where: { id: dto.listId, project: { workspaceId } },
      select: { id: true, projectId: true, project: { select: { name: true } } },
    });
    if (!list || list.projectId !== dto.projectId) throw new BadRequestException("Lista inválida para este projeto");

    const keyPrefix = list.project.name.slice(0, 3).toUpperCase();
    const count = await this.prisma.task.count({ where: { workspaceId } });

    const task = await this.prisma.withOutbox(
      workspaceId,
      { type: "task.created", aggregate: "Task", aggregateId: "pending", payload: { title: dto.title, projectId: dto.projectId } },
      async (tx) => {
        const created = await (tx as PrismaService).task.create({
          data: {
            workspaceId,
            projectId: dto.projectId,
            listId: dto.listId,
            key: `${keyPrefix}-${140 + count}`,
            title: dto.title,
            description: dto.description,
            status: dto.status ?? "todo",
            priority: dto.priority ?? "none",
            dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
            estimateMinutes: dto.estimateMinutes,
            parentId: dto.parentId,
            createdById: userId,
            assignees: { create: (dto.assigneeIds ?? []).map((id) => ({ userId: id })) },
          },
        });
        await (tx as PrismaService).activityLog.create({
          data: {
            workspaceId,
            taskId: created.id,
            actorId: userId,
            entityType: "Task",
            entityId: created.id,
            action: "task.created",
            metadata: { key: created.key },
          },
        });
        return created;
      },
    );

    this.realtime.emitToWorkspace(workspaceId, "task:created", { taskId: task.id, key: task.key });
    return task;
  }

  async update(userId: string, workspaceId: string, role: WorkspaceRole, id: string, dto: UpdateTaskDto) {
    if (!can(role, "task:update")) throw new ForbiddenException("Papel sem permissão para editar tarefas");
    const current = await this.repo.findById(workspaceId, id);
    if (!current) throw new NotFoundException("Tarefa não encontrada");

    const statusChanged = dto.status && dto.status !== current.status;

    await this.prisma.withOutbox(
      workspaceId,
      { type: statusChanged ? "task.status.changed" : "task.updated", aggregate: "Task", aggregateId: id, payload: { id, before: { status: current.status }, after: { status: dto.status } } },
      async (tx) => {
        await (tx as PrismaService).task.update({
          where: { id },
          data: {
            title: dto.title ?? undefined,
            description: dto.description ?? undefined,
            status: dto.status ?? undefined,
            priority: dto.priority ?? undefined,
            dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
            completedAt: statusChanged && dto.status === "done" ? new Date() : undefined,
            assignees: dto.assigneeIds
              ? { deleteMany: {}, create: dto.assigneeIds.map((uid) => ({ userId: uid })) }
              : undefined,
          },
        });
        await (tx as PrismaService).activityLog.create({
          data: {
            workspaceId,
            taskId: id,
            actorId: userId,
            entityType: "Task",
            entityId: id,
            action: statusChanged ? "task.status.changed" : "task.updated",
            metadata: { from: current.status, to: dto.status ?? current.status },
          },
        });
      },
    );

    this.realtime.emitToWorkspace(workspaceId, "task:updated", { taskId: id, status: dto.status });
    return this.findOne(workspaceId, id);
  }

  async remove(workspaceId: string, role: WorkspaceRole, id: string) {
    if (!can(role, "task:delete")) throw new ForbiddenException("Papel sem permissão para remover tarefas");
    await this.repo.softDelete(workspaceId, id);
    this.realtime.emitToWorkspace(workspaceId, "task:deleted", { taskId: id });
    return { ok: true, recoverableUntil: new Date(Date.now() + 30 * 86400000) };
  }

  /** Move no Kanban com posição fracionária (evita reescrita em lote). */
  async move(workspaceId: string, id: string, status: string, beforeId?: string, afterId?: string) {
    const [before, after] = await Promise.all([
      beforeId ? this.prisma.task.findFirst({ where: { id: beforeId, workspaceId }, select: { position: true } }) : null,
      afterId ? this.prisma.task.findFirst({ where: { id: afterId, workspaceId }, select: { position: true } }) : null,
    ]);
    const position = before && after ? (before.position + after.position) / 2 : (before?.position ?? 0) + 1024;

    await this.prisma.withOutbox(
      workspaceId,
      { type: "task.moved", aggregate: "Task", aggregateId: id, payload: { id, status, position } },
      async (tx) => {
        await (tx as PrismaService).task.updateMany({ where: { id, workspaceId }, data: { status, position } });
      },
    );
    this.realtime.emitToWorkspace(workspaceId, "task:moved", { taskId: id, status });
    return { id, status, position };
  }
}
