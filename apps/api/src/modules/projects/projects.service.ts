import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { RedisService } from "../../infrastructure/cache/redis.service";

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async list(workspaceId: string, spaceId?: string) {
    const cacheKey = `projects:${workspaceId}:${spaceId ?? "all"}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const projects = await this.prisma.project.findMany({
      where: { workspaceId, archivedAt: null, ...(spaceId ? { spaceId } : {}) },
      include: {
        space: { select: { name: true, color: true } },
        _count: { select: { tasks: true } },
      },
      orderBy: [{ status: "asc" }, { position: "asc" }],
    });
    await this.redis.set(cacheKey, JSON.stringify(projects), 30);
    return projects;
  }

  async create(workspaceId: string, dto: { name: string; spaceId: string; description?: string; dueDate?: string }) {
    const space = await this.prisma.space.findFirst({ where: { id: dto.spaceId, workspaceId } });
    if (!space) throw new NotFoundException("Espaço não encontrado neste workspace");

    const slug = dto.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");

    const project = await this.prisma.project.create({
      data: {
        workspaceId,
        spaceId: dto.spaceId,
        name: dto.name,
        slug,
        description: dto.description,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        lists: { create: { name: "Backlog" } },
      },
      include: { lists: true },
    });
    await this.redis.del(`projects:${workspaceId}:all`, `projects:${workspaceId}:${dto.spaceId}`);
    return project;
  }

  /** Metas calculadas no banco — evita N+1 ao renderizar a lista de projetos. */
  async stats(workspaceId: string, projectId: string) {
    const project = await this.prisma.project.findFirst({ where: { id: projectId, workspaceId }, select: { id: true } });
    if (!project) throw new NotFoundException("Projeto não encontrado");

    const grouped = await this.prisma.task.groupBy({
      by: ["status"],
      where: { projectId, workspaceId, deletedAt: null },
      _count: { _all: true },
    });
    const overdue = await this.prisma.task.count({
      where: { projectId, workspaceId, deletedAt: null, status: { not: "done" }, dueDate: { lt: new Date() } },
    });
    const total = grouped.reduce((acc, g) => acc + g._count._all, 0);
    const done = grouped.find((g) => g.status === "done")?._count._all ?? 0;
    return { total, done, byStatus: grouped, overdue, progress: total ? Math.round((done / total) * 100) : 0 };
  }
}
