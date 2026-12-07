import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import type { CreateListDto } from "./dto";

/** Listas (List) são o contêiner direto das tarefas dentro de um projeto. */
@Injectable()
export class ListsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(workspaceId: string, projectId: string) {
    const project = await this.prisma.project.findFirst({ where: { id: projectId, workspaceId }, select: { id: true } });
    if (!project) throw new NotFoundException("Projeto não encontrado neste workspace");

    return this.prisma.taskList.findMany({
      where: { projectId, archivedAt: null },
      include: { _count: { select: { tasks: true } } },
      orderBy: { position: "asc" },
    });
  }

  async create(workspaceId: string, role: WorkspaceRole, dto: CreateListDto) {
    if (!can(role, "list:create")) throw new ForbiddenException("Papel sem permissão para criar listas");

    const project = await this.prisma.project.findFirst({ where: { id: dto.projectId, workspaceId }, select: { id: true } });
    if (!project) throw new NotFoundException("Projeto não encontrado neste workspace");

    const position = dto.position ?? (await this.prisma.taskList.count({ where: { projectId: dto.projectId } }));
    return this.prisma.taskList.create({
      data: { projectId: dto.projectId, name: dto.name, description: dto.description, position },
    });
  }

  async archive(workspaceId: string, role: WorkspaceRole, id: string) {
    if (!can(role, "project:update")) throw new ForbiddenException("Papel sem permissão para arquivar listas");

    const list = await this.prisma.taskList.findFirst({ where: { id, project: { workspaceId } }, select: { id: true } });
    if (!list) throw new NotFoundException("Lista não encontrada neste workspace");

    const open = await this.prisma.task.count({ where: { listId: id, deletedAt: null } });
    if (open > 0) throw new ForbiddenException(`Existem ${open} tarefas nesta lista — mova ou exclua antes de arquivar`);
    return this.prisma.taskList.update({ where: { id }, data: { archivedAt: new Date() } });
  }
}
