import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import * as amqp from "amqplib";

type AmqpConnection = {
  createChannel(): Promise<AmqpChannel>;
  on(event: string, listener: (err: Error) => void): void;
  close(): Promise<void>;
};
type AmqpChannel = {
  assertExchange(exchange: string, type: string, options?: Record<string, unknown>): Promise<unknown>;
  publish(exchange: string, routingKey: string, content: Buffer, options?: Record<string, unknown>): boolean;
  close(): Promise<void>;
};
import { PrismaService } from "../database/prisma.service";

/**
 * Transactional Outbox Publisher.
 *
 * O agregado e o evento são gravados na MESMA transação PostgreSQL
 * (PrismaService.withOutbox). Este poller lê eventos PENDING com
 * FOR UPDATE SKIP LOCKED, publica no RabbitMQ e marca como PUBLISHED.
 * Garante at-least-once: consumidores devem ser idempotentes.
 */
@Injectable()
export class OutboxPublisher implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxPublisher.name);
  private connection: AmqpConnection | null = null;
  private channel: AmqpChannel | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.connect();
    const interval = Number(process.env.OUTBOX_POLL_INTERVAL_MS ?? 2000);
    this.timer = setInterval(() => void this.poll(), interval);
  }

  private async connect() {
    const url = process.env.RABBITMQ_URL;
    if (!url) {
      this.logger.warn("RABBITMQ_URL não definido — outbox em modo somente-banco");
      return;
    }
    try {
      this.connection = (await amqp.connect(url)) as unknown as AmqpConnection;
      this.channel = await this.connection.createChannel();
      await this.channel.assertExchange("taskflow.events", "topic", { durable: true });
      this.connection.on("error", (err) => this.logger.error(`Conexão AMQP: ${err.message}`));
      this.logger.log("Conectado ao RabbitMQ (exchange taskflow.events)");
    } catch (err) {
      this.logger.warn(`RabbitMQ indisponível: ${(err as Error).message} — eventos ficam no outbox`);
    }
  }

  async poll() {
    if (this.running) return;
    this.running = true;
    try {
      const events = await this.prisma.$queryRaw<Array<{ id: string; workspace_id: string; event_type: string; payload: unknown }>>`
        SELECT id, "workspaceId" AS workspace_id, "eventType" AS event_type, payload
        FROM "OutboxEvent"
        WHERE status = 'PENDING'
        ORDER BY "createdAt" ASC
        LIMIT 50
        FOR UPDATE SKIP LOCKED
      `;
      if (!events.length) return;

      for (const event of events) {
        try {
          this.channel?.publish("taskflow.events", event.event_type, Buffer.from(JSON.stringify(event.payload)), {
            persistent: true,
            contentType: "application/json",
            messageId: event.id,
            appId: "taskflow-api",
          });
          await this.prisma.outboxEvent.update({
            where: { id: event.id },
            data: { status: "PUBLISHED", publishedAt: new Date() },
          });
        } catch (err) {
          await this.prisma.outboxEvent.update({
            where: { id: event.id },
            data: { status: "FAILED", attempts: { increment: 1 }, lastError: (err as Error).message },
          });
        }
      }
      this.logger.debug(`Publicados ${events.length} eventos do outbox`);
    } catch {
      // tabela pode não existir antes da primeira migration
    } finally {
      this.running = false;
    }
  }

  async onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
    await this.channel?.close().catch(() => undefined);
    await this.connection?.close().catch(() => undefined);
  }
}
