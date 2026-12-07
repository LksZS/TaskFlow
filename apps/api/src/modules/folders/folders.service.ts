import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import type { CreateFolderDto } from "./dto";

@Injectable()
export class FoldersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(workspaceId: string, spaceId: string) {
    const space = await this.prisma.space.findFirst({ where: { id: spaceId, workspaceId }, select: { id: true } });
    if (!space) throw new NotFoundException("Espaço não encontrado neste workspace");

    return this.prisma.folder.findMany({
      where: { spaceId, archivedAt: null },
      include: { projects: { where: { archivedAt: null }, select: { id: true, name: true, status: true } } },
      orderBy: { position: "asc" },
    });
  }

  async create(workspaceId: string, role: WorkspaceRole, dto: CreateFolderDto) {
    if (!can(role, "project:create")) throw new ForbiddenException("Papel sem permissão para criar pastas");

    const space = await this.prisma.space.findFirst({ where: { id: dto.spaceId, workspaceId }, select: { id: true } });
    if (!space) throw new NotFoundException("Espaço não encontrado neste workspace");

    return this.prisma.folder.create({
      data: { spaceId: dto.spaceId, name: dto.name, color: dto.color, position: dto.position ?? 0 },
    });
  }

  /** Arquivar uma pasta mantém os projetos — eles voltam para a raiz do espaço. */
  async archive(workspaceId: string, role: WorkspaceRole, id: string) {
    if (!can(role, "project:delete")) throw new ForbiddenException("Apenas Owner e Admin arquivam pastas");

    const folder = await this.prisma.folder.findFirst({ where: { id, space: { workspaceId } }, select: { id: true } });
    if (!folder) throw new NotFoundException("Pasta não encontrada neste workspace");

    await this.prisma.project.updateMany({ where: { folderId: id }, data: { folderId: null } });
    return this.prisma.folder.update({ where: { id }, data: { archivedAt: new Date() } });
  }
}
