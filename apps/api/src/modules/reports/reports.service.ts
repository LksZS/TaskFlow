import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  /** KPIs agregados por workspace — sempre filtrados no WHERE, nunca em memória. */
  async overview(workspaceId: string) {
    const [byStatus, byPriority, overdue, completedLast7, members] = await Promise.all([
      this.prisma.task.groupBy({ by: ["status"], where: { workspaceId, deletedAt: null }, _count: { _all: true } }),
      this.prisma.task.groupBy({ by: ["priority"], where: { workspaceId, deletedAt: null }, _count: { _all: true } }),
      this.prisma.task.count({ where: { workspaceId, deletedAt: null, status: { not: "done" }, dueDate: { lt: new Date() } } }),
      this.prisma.task.count({
        where: { workspaceId, status: "done", completedAt: { gte: new Date(Date.now() - 7 * 86400000) } },
      }),
      this.prisma.workspaceMember.count({ where: { workspaceId, status: "ACTIVE" } }),
    ]);

    const total = byStatus.reduce((acc, s) => acc + s._count._all, 0);
    const done = byStatus.find((s) => s.status === "done")?._count._all ?? 0;
    return {
      total,
      done,
      overdue,
      completedLast7,
      members,
      completionRate: total ? Math.round((done / total) * 100) : 0,
      byStatus: byStatus.map((s) => ({ status: s.status, count: s._count._all })),
      byPriority: byPriority.map((p) => ({ priority: p.priority, count: p._count._all })),
    };
  }

  async throughput(workspaceId: string, weeks = 8) {
    const since = new Date(Date.now() - weeks * 7 * 86400000);
    const tasks = await this.prisma.task.findMany({
      where: { workspaceId, completedAt: { gte: since } },
      select: { completedAt: true },
    });
    const buckets = new Map<string, number>();
    tasks.forEach((t) => {
      if (!t.completedAt) return;
      const week = `${Math.floor((Date.now() - t.completedAt.getTime()) / (7 * 86400000))}`;
      buckets.set(week, (buckets.get(week) ?? 0) + 1);
    });
    return { weeks, buckets: Object.fromEntries(buckets) };
  }
}
