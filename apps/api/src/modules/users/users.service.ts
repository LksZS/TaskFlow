import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/database/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async profile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, title: true, avatarUrl: true, timezone: true, mfaEnabled: true, createdAt: true },
    });
    if (!user) throw new NotFoundException("Usuário não encontrado");
    return user;
  }

  async update(userId: string, patch: { name?: string; title?: string; timezone?: string }) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { ...patch },
      select: { id: true, name: true, title: true, timezone: true },
    });
  }

  /** Lista somente membros do workspace do contexto — nunca global. */
  async listInWorkspace(workspaceId: string) {
    return this.prisma.workspaceMember.findMany({
      where: { workspaceId, status: "ACTIVE" },
      select: {
        baseRole: true,
        joinedAt: true,
        user: { select: { id: true, name: true, email: true, title: true, avatarUrl: true } },
      },
      orderBy: { joinedAt: "asc" },
    });
  }
}
