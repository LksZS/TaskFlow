import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PlanTier, ROLE_PERMISSIONS } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";

@Injectable()
export class WorkspacesService {
  constructor(private readonly prisma: PrismaService) {}

  async listFor(userId: string) {
    const memberships = await this.prisma.workspaceMember.findMany({
      where: { userId, status: "ACTIVE" },
      include: { workspace: { select: { id: true, name: true, slug: true, plan: true, logoUrl: true } } },
    });
    return memberships.map((m) => ({ ...m.workspace, role: m.baseRole }));
  }

  async detail(workspaceId: string, role: string) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { id: true, name: true, slug: true, plan: true, region: true, dataResidency: true, createdAt: true },
    });
    if (!workspace) throw new NotFoundException("Workspace não encontrado");
    return { ...workspace, permissions: ROLE_PERMISSIONS[role as keyof typeof ROLE_PERMISSIONS] ?? [] };
  }

  async seatsUsage(workspaceId: string) {
    const [workspace, members, invites] = await Promise.all([
      this.prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId }, select: { plan: true } }),
      this.prisma.workspaceMember.count({ where: { workspaceId, status: "ACTIVE" } }),
      this.prisma.invite.count({ where: { workspaceId, status: "PENDING" } }),
    ]);
    const limits: Record<PlanTier, number> = { FREE: 5, TEAM: 25, BUSINESS: 200, ENTERPRISE: Number.POSITIVE_INFINITY };
    const limit = limits[workspace.plan as PlanTier] ?? 5;
    return { plan: workspace.plan, active: members, pendingInvites: invites, limit, atCapacity: members >= limit };
  }

  async invite(workspaceId: string, invitedById: string, dto: { email: string; role: string; message?: string }) {
    const usage = await this.seatsUsage(workspaceId);
    if (usage.atCapacity) throw new ForbiddenException("Limite de seats do plano atingido");

    return this.prisma.invite.create({
      data: {
        workspaceId,
        email: dto.email,
        role: dto.role,
        invitedById,
        message: dto.message,
        token: crypto.randomUUID(),
        expiresAt: new Date(Date.now() + 7 * 86400000),
      },
      select: { id: true, email: true, role: true, status: true, expiresAt: true },
    });
  }
}
