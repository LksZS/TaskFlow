import amqp from "amqplib";
import { PrismaClient } from "@prisma/client";
import { Cache, Mailer, createRealtimeBridge } from "./infrastructure";
import { config } from "./config";
import { startNotificationConsumer } from "./consumers/notification.consumer";
import { runRetentionJob } from "./jobs/retention.job";
import { runDueSoonJob } from "./jobs/due-soon.job";

const prisma = new PrismaClient();
const cache = new Cache(config.redisUrl);
const mailer = new Mailer();
const realtime = createRealtimeBridge();

async function main() {
  console.info("[worker] iniciando TaskFlow Worker");
  console.info("[worker] filas: task.* · comment.* · privacy.*");

  let connection: Awaited<ReturnType<typeof amqp.connect>> | null = null;
  try {
    connection = await amqp.connect(config.rabbitmqUrl);
    const channel = await connection.createChannel();
    await channel.assertExchange(config.exchange, "topic", { durable: true });
    await startNotificationConsumer(channel, { prisma, cache, mailer, realtime });
    console.info("[worker] consumidor de notificações conectado");
    connection.on("error", (err: Error) => console.error("[worker] erro AMQP:", err.message));
  } catch (error) {
    console.warn("[worker] RabbitMQ indisponível — jobs agendados seguirão ativos:", (error as Error).message);
  }

  // Scheduler simplificado (em produção: cron do Azure Container Apps Jobs)
  const runDaily = async () => {
    try {
      await runRetentionJob(prisma);
      await runDueSoonJob(prisma);
    } catch (error) {
      console.error("[worker] falha nos jobs diários:", (error as Error).message);
    }
  };

  if (process.env.RUN_JOBS_ON_START === "true") void runDaily();
  const interval = setInterval(() => void runDaily(), 24 * 60 * 60 * 1000);

  const shutdown = async () => {
    console.info("[worker] encerrando…");
    clearInterval(interval);
    realtime.close();
    await prisma.$disconnect();
    await connection?.close().catch(() => undefined);
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

void main().catch((error) => {
  console.error("[worker] erro fatal:", error);
  process.exit(1);
});
