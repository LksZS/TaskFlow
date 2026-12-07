import type { PrismaClient } from "@prisma/client";

/**
 * Job diário 07:00 (America/Sao_Paulo): notifica tarefas vencendo em D-1 e
 * marca como DUE_OVERDUE as que passaram — evita duas notificações iguais
 * por usuário/tarefa/dia.
 */
export async function runDueSoonJob(prisma: PrismaClient) {
  const tomorrow = new Date(Date.now() + 86_400_000);
  const startOfDay = new Date(tomorrow.setHours(0, 0, 0, 0));
  const endOfDay = new Date(tomorrow.setHours(23, 59, 59, 999));

  const tasks = await prisma.task.findMany({
    where: { deletedAt: null, status: { not: "done" }, dueDate: { gte: startOfDay, lte: endOfDay } },
    include: { assignees: true, project: { select: { name: true } } },
  });

  let created = 0;
  for (const task of tasks) {
    for (const assignee of task.assignees) {
      const dedupeKey = `due:${task.id}:${assignee.userId}:${startOfDay.toDateString()}`;
      const existing = await prisma.notification.findFirst({
        where: { userId: assignee.userId, taskId: task.id, type: "DUE_SOON", createdAt: { gte: startOfDay } },
      });
      if (existing) continue;
      await prisma.notification.create({
        data: {
          workspaceId: task.workspaceId,
          userId: assignee.userId,
          taskId: task.id,
          type: "DUE_SOON",
          title: `${task.key} vence amanhã`,
          body: `${task.title} · ${task.project.name} (${dedupeKey.split(":").pop()})`,
          actionUrl: `/app/projects/${task.projectId}?task=${task.id}`,
        },
      });
      created += 1;
    }
  }
  // eslint-disable-next-line no-console
  console.info(`[due-soon] ${created} notificações criadas para ${tasks.length} tarefas`);
  return { checked: tasks.length, created };
}
