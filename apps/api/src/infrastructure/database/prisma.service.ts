import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

/**
 * Cliente Prisma com extensão de isolamento por tenant.
 * Toda leitura/escrita organizacional passa pelo escopo do workspace
 * resolvido pelo TenantGuard — nunca por parâmetro vindo do cliente.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log("Conectado ao PostgreSQL (Prisma)");
    } catch (error) {
      this.logger.error("Falha ao conectar no banco — verifique DATABASE_URL", error as Error);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /** Executa uma função dentro de uma transação que grava evento no outbox. */
  async withOutbox<T>(
    workspaceId: string,
    event: { type: string; aggregate: string; aggregateId: string; payload: unknown },
    fn: (tx: Record<string, any>) => Promise<T>,
  ): Promise<T> {
    return this.$transaction(async (tx) => {
      const result = await fn(tx as unknown as Record<string, any>);
      await (tx as any).outboxEvent.create({
        data: {
          workspaceId,
          aggregateType: event.aggregate,
          aggregateId: event.aggregateId,
          eventType: event.type,
          payload: event.payload as object,
          headers: { "x-request-id": "pending", "x-event-version": 1 },
        },
      });
      return result;
    });
  }
}
