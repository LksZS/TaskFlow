import { Logger } from "@nestjs/common";
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import { RedisService } from "../cache/redis.service";

const PRESENCE_TTL_SECONDS = 45;

/**
 * Presença e fan-out em tempo real.
 * Em produção o adapter Socket.IO usa Redis pub/sub para sincronizar
 * múltiplos pods; a presença expira por TTL com heartbeat de 15s.
 */
@WebSocketGateway({ cors: { origin: true, credentials: true }, namespace: "/realtime" })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private readonly online = new Map<string, number>();

  constructor(private readonly redis: RedisService) {}

  async handleConnection(client: Socket) {
    const userId = client.handshake.auth?.userId as string | undefined;
    const workspaceId = client.handshake.auth?.workspaceId as string | undefined;
    if (!userId || !workspaceId) {
      client.disconnect(true);
      return;
    }
    await client.join(`ws:${workspaceId}`);
    // Sala privada: notificações pessoais não vazam para o workspace inteiro.
    await client.join(`user:${userId}`);
    this.online.set(userId, (this.online.get(userId) ?? 0) + 1);
    await this.redis.set(`presence:${workspaceId}:${userId}`, "online", PRESENCE_TTL_SECONDS);
    this.server.to(`ws:${workspaceId}`).emit("presence:update", { userId, status: "online" });
  }

  async handleDisconnect(client: Socket) {
    const userId = client.handshake.auth?.userId as string | undefined;
    const workspaceId = client.handshake.auth?.workspaceId as string | undefined;
    if (!userId || !workspaceId) return;
    const remaining = Math.max(0, (this.online.get(userId) ?? 1) - 1);
    if (remaining > 0) {
      this.online.set(userId, remaining);
      return;
    }
    this.online.delete(userId);
    await this.redis.del(`presence:${workspaceId}:${userId}`);
    this.server.to(`ws:${workspaceId}`).emit("presence:update", { userId, status: "offline" });
  }

  emitToWorkspace(workspaceId: string, event: string, payload: unknown) {
    this.server?.to(`ws:${workspaceId}`).emit(event, payload);
  }

  /** Entrega eventos pessoais (ex.: notificação atribuída) a todas as abas. */
  emitToUser(userId: string, event: string, payload: unknown) {
    this.server?.to(`user:${userId}`).emit(event, payload);
  }

  /** Contagem de sockets ativos por usuário — presença efêmera, em memória. */
  onlineIn(workspaceId: string): number {
    // A contagem autoritativa por workspace vem das salas do Socket.IO.
    const room = this.server?.sockets?.adapter?.rooms?.get(`ws:${workspaceId}`);
    return room?.size ?? 0;
  }
}
