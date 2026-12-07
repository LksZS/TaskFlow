import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { RealtimeGateway } from "../../infrastructure/realtime/realtime.gateway";

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  /** Usado pelos workers (task.assigned, mention, due_soon) para notificar em tempo real. */
  async create(input: {
    workspaceId: string;
    userId: string;
    type: string;
    title: string;
    body?: string;
    actionUrl?: string;
    taskId?: string;
  }) {
    const notification = await this.prisma.notification.create({ data: input });
    this.realtime.emitToWorkspace(input.workspaceId, "notification:new", {
      userId: input.userId,
      title: input.title,
      type: input.type,
    });
    return notification;
  }

  list(userId: string, onlyUnread = false) {
    return this.prisma.notification.findMany({
      where: { userId, ...(onlyUnread ? { readAt: null } : {}) },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }

  markAllRead(userId: string) {
    return this.prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
  }
}
