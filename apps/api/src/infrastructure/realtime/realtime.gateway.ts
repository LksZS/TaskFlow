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

  constructor(private readonly redis: RedisService) {}

  async handleConnection(client: Socket) {
    const userId = client.handshake.auth?.userId as string | undefined;
    const workspaceId = client.handshake.auth?.workspaceId as string | undefined;
    if (!userId || !workspaceId) {
      client.disconnect(true);
      return;
    }
    await client.join(`ws:${workspaceId}`);
    await this.redis.set(`presence:${workspaceId}:${userId}`, "online", PRESENCE_TTL_SECONDS);
    this.server.to(`ws:${workspaceId}`).emit("presence:update", { userId, status: "online" });
  }

  async handleDisconnect(client: Socket) {
    const userId = client.handshake.auth?.userId as string | undefined;
    const workspaceId = client.handshake.auth?.workspaceId as string | undefined;
    if (!userId || !workspaceId) return;
    await this.redis.del(`presence:${workspaceId}:${userId}`);
    this.server.to(`ws:${workspaceId}`).emit("presence:update", { userId, status: "offline" });
  }

  emitToWorkspace(workspaceId: string, event: string, payload: unknown) {
    this.server?.to(`ws:${workspaceId}`).emit(event, payload);
  }
}
