import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import type { CreateSpaceDto, UpdateSpaceDto } from "./dto";

/**
 * Espaços são o nível departamental: agrupam projetos e podem ser privados.
 * Membros com acesso a um espaço privado recebem uma linha em SpaceMember.
 */
@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  private slugify(value: string) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async list(workspaceId: string, userId: string, role: WorkspaceRole) {
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      select: { id: true },
    });

    return this.prisma.space.findMany({
      where: {
        workspaceId,
        archivedAt: null,
        // Espaços privados só são listados para quem tem SpaceMember.
        OR: [{ isPrivate: false }, ...(member ? [{ members: { some: { memberId: member.id } } }] : [])],
      },
      include: {
        _count: { select: { projects: true, members: true } },
        folders: { select: { id: true, name: true, position: true }, orderBy: { position: "asc" } },
      },
      orderBy: { position: "asc" },
    });
  }

  async findOne(workspaceId: string, id: string) {
    const space = await this.prisma.space.findFirst({
      where: { id, workspaceId, archivedAt: null },
      include: {
        projects: {
          where: { archivedAt: null },
          select: { id: true, name: true, status: true, health: true, dueDate: true },
        },
        folders: { include: { projects: { select: { id: true, name: true } } } },
        _count: { select: { members: true } },
      },
    });
    if (!space) throw new NotFoundException("Espaço não encontrado neste workspace");
    return space;
  }

  async create(workspaceId: string, role: WorkspaceRole, dto: CreateSpaceDto) {
    if (!can(role, "space:create")) throw new ForbiddenException("Papel sem permissão para criar espaços");

    const slug = dto.slug ?? this.slugify(dto.name);
    const exists = await this.prisma.space.findFirst({ where: { workspaceId, slug } });
    if (exists) throw new ConflictException(`Já existe um espaço com o slug "${slug}"`);

    const position = await this.prisma.space.count({ where: { workspaceId } });
    return this.prisma.space.create({
      data: { workspaceId, name: dto.name, slug, description: dto.description, color: dto.color, isPrivate: dto.isPrivate ?? false, position },
    });
  }

  async update(workspaceId: string, role: WorkspaceRole, id: string, dto: UpdateSpaceDto) {
    if (!can(role, "space:update")) throw new ForbiddenException("Papel sem permissão para editar espaços");
    await this.assertEqualToWorkspace(workspaceId, id);
    return this.prisma.space.update({
      where: { id },
      data: { name: dto.name, description: dto.description, color: dto.color, isPrivate: dto.isPrivate },
    });
  }

  /** Soft delete: o espaço sai da navegação, mas os dados permanecem recuperáveis. */
  async archive(workspaceId: string, role: WorkspaceRole, id: string) {
    if (!can(role, "space:delete")) throw new ForbiddenException("Apenas Owner e Admin arquivam espaços");
    await this.assertEqualToWorkspace(workspaceId, id);
    return this.prisma.space.update({ where: { id }, data: { archivedAt: new Date() } });
  }

  /** Concede ou revoga acesso a um espaço privado. */
  async setMemberAccess(workspaceId: string, role: WorkspaceRole, spaceId: string, memberId: string, grant: boolean) {
    if (!can(role, "space:manage_members")) throw new ForbiddenException("Papel sem permissão para gerenciar acesso ao espaço");
    const space = await this.prisma.space.findFirst({ where: { id: spaceId, workspaceId }, select: { isPrivate: true } });
    if (!space) throw new NotFoundException("Espaço não encontrado neste workspace");

    const member = await this.prisma.workspaceMember.findFirst({ where: { id: memberId, workspaceId } });
    if (!member) throw new NotFoundException("Membro não encontrado neste workspace");

    if (!grant) {
      await this.prisma.spaceMember.deleteMany({ where: { spaceId, memberId } });
      return { spaceId, memberId, granted: false };
    }
    await this.prisma.spaceMember.upsert({
      where: { spaceId_memberId: { spaceId, memberId } },
      create: { spaceId, memberId },
      update: {},
    });
    return { spaceId, memberId, granted: true };
  }

  private async assertEqualToWorkspace(workspaceId: string, id: string) {
    const found = await this.prisma.space.findFirst({ where: { id, workspaceId }, select: { id: true } });
    if (!found) throw new NotFoundException("Espaço não encontrado neste workspace");
  }
}
