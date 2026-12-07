import type { PrismaClient } from "@prisma/client";
import type { Channel, ConsumeMessage } from "amqplib";
import type { Cache, Mailer } from "../infrastructure";
import { config } from "../config";

type Deps = {
  prisma: PrismaClient;
  cache: Cache;
  mailer: Mailer;
  realtime: { emit: (workspaceId: string, event: string, payload: unknown) => void };
};

const MAX_RETRIES = 3;

/**
 * Consumer de notificações com:
 *  • ack manual após processamento (nack → DLQ em falha definitiva)
 *  • idempotência por messageId no Redis (evento pode chegar 2×)
 *  • roteamento por tipo de evento
 */
export function startNotificationConsumer(channel: Channel, deps: Deps): Promise<void> {
  return new Promise((resolve, reject) => {
    channel
      .assertQueue(config.queue, { durable: true, deadLetterExchange: "", deadLetterRoutingKey: config.dlq })
      .then(async () => {
        await channel.assertQueue(config.dlq, { durable: true });
        await channel.bindQueue(config.queue, config.exchange, "task.*");
        await channel.bindQueue(config.queue, config.exchange, "comment.*");
        await channel.bindQueue(config.queue, config.exchange, "privacy.*");
        await channel.prefetch(20);
        await channel.consume(config.queue, async (message: ConsumeMessage | null) => {
          if (!message) return;
          const attempts = Number(message.properties.headers?.["x-retries"] ?? 0);
          try {
            const eventType = message.fields.routingKey;
            const payload = JSON.parse(message.content.toString());
            const messageId = message.properties.messageId ?? `${eventType}:${Date.now()}`;

            if (await deps.cache.seen(messageId)) {
              channel.ack(message);
              return;
            }

            await handle(eventType, payload, deps);
            channel.ack(message);
          } catch (error) {
            const err = error as Error;
            if (attempts >= MAX_RETRIES) {
              // eslint-disable-next-line no-console
              console.error(`[consumer] evento enviado para DLQ após ${attempts} tentativas: ${err.message}`);
              channel.nack(message, false, false);
            } else {
              channel.nack(message, false, true);
            }
          }
        });
        resolve();
      })
      .catch(reject);
  });
}

async function handle(eventType: string, payload: Record<string, unknown>, deps: Deps) {
  const workspaceId = String(payload.workspaceId ?? "");
  if (!workspaceId) return;

  switch (eventType) {
    case "task.created":
    case "task.assigned": {
      const taskId = String(payload.taskId ?? payload.id ?? "");
      const task = taskId
        ? await deps.prisma.task.findFirst({
            where: { id: taskId },
            include: { assignees: { include: { user: true } }, project: true },
          })
        : null;
      if (!task) return;

      for (const assignee of task.assignees) {
        if (assignee.userId === payload.actorId) continue;
        await deps.prisma.notification.create({
          data: {
            workspaceId,
            userId: assignee.userId,
            taskId: task.id,
            type: eventType === "task.assigned" ? "TASK_ASSIGNED" : "TASK_ASSIGNED",
            title: `Você foi atribuído a ${task.key}`,
            body: task.title,
            actionUrl: `/app/projects/${task.projectId}?task=${task.id}`,
          },
        });
        await deps.mailer.send(
          assignee.user.email,
          `[TaskFlow] Nova tarefa atribuída: ${task.key}`,
          `${task.title}\n\nProjeto: ${task.project.name}\n\nAcesse: ${process.env.WEB_URL}/app/projects/${task.projectId}?task=${task.id}`,
        );
      }
      deps.realtime.emit(workspaceId, "task:notified", { taskId: task.id });
      break;
    }

    case "comment.created": {
      const mentioned = (payload.mentions as string[] | undefined) ?? [];
      for (const userId of mentioned) {
        await deps.prisma.notification.create({
          data: {
            workspaceId,
            userId,
            taskId: String(payload.taskId ?? "") || undefined,
            type: "MENTION",
            title: "Você foi mencionado em um comentário",
            body: String(payload.excerpt ?? ""),
            actionUrl: `/app/projects/${payload.projectId}?task=${payload.taskId}`,
          },
        });
      }
      deps.realtime.emit(workspaceId, "comment:notified", { taskId: payload.taskId, mentions: mentioned });
      break;
    }

    case "privacy.request.created": {
      const privacyTeam = await deps.prisma.workspaceMember.findMany({
        where: { workspaceId, baseRole: { in: ["OWNER", "ADMIN"] } },
        include: { user: true },
      });
      for (const member of privacyTeam) {
        await deps.prisma.notification.create({
          data: {
            workspaceId,
            userId: member.userId,
            type: "PRIVACY",
            title: `Nova solicitação ${payload.protocol}`,
            body: "Prazo legal de 15 dias. Verifique a identidade e registre evidências.",
            actionUrl: "/app/privacy/requests",
          },
        });
      }
      break;
    }

    default:
      // eslint-disable-next-line no-console
      console.info(`[consumer] evento sem handler: ${eventType}`);
  }
}
