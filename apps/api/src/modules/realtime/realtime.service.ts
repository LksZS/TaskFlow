import { Injectable } from "@nestjs/common";
import { RealtimeGateway } from "../../infrastructure/realtime/realtime.gateway";
import { PrismaService } from "../../infrastructure/database/prisma.service";

@Injectable()
export class RealtimeService {
  constructor(
    private readonly gateway: RealtimeGateway,
    private readonly prisma: PrismaService,
  ) {}

  /** Quem está online agora no workspace (dado efêmero, nunca persistido). */
  presence(workspaceId: string) {
    return { workspaceId, online: this.gateway.onlineIn(workspaceId), at: new Date().toISOString() };
  }

  /** Emite um evento de domínio para o workspace — usado por serviços e jobs. */
  broadcast(workspaceId: string, event: string, payload: unknown) {
    this.gateway.emitToWorkspace(workspaceId, event, payload);
    return { emitted: true, event, workspaceId };
  }

  /** Sala privada por usuário: notificações pessoais não vazam para o workspace. */
  notifyUser(userId: string, event: string, payload: unknown) {
    this.gateway.emitToUser(userId, event, payload);
    return { emitted: true, event, userId };
  }
}
