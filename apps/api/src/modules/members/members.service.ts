import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { RedisService } from "../../infrastructure/cache/redis.service";
import type { InviteMemberDto, UpdateMemberDto } from "./dto";

const SEAT_LIMITS: Record<string, number> = { FREE: 5, TEAM: 25, BUSINESS: 200 };

@Injectable()
export class MembersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async list(workspaceId: string) {
    return this.prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: {
        user: { select: { id: true, name: true, email: true, title: true, avatarUrl: true, mfaEnabled: true, lastActiveAt: true } },
        role: { select: { id: true, name: true } },
      },
      orderBy: [{ baseRole: "asc" }, { joinedAt: "asc" }],
    });
  }

  /**
   * Convida por e-mail respeitando o limite de seats do plano.
   * Se o usuário já tem conta, o convite é vinculado a ele; caso contrário,
   * fica pendente até o registro com o mesmo e-mail.
   */
  async invite(workspaceId: string, actorId: string, role: WorkspaceRole, dto: InviteMemberDto) {
    if (!can(role, "member:invite")) throw new ForbiddenException("Papel sem permissão para convidar membros");

    const workspace = await this.prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true, name: true } });
    if (!workspace) throw new NotFoundException("Workspace não encontrado");

    const active = await this.prisma.workspaceMember.count({ where: { workspaceId, status: { in: ["ACTIVE", "INVITED"] } } });
    const limit = SEAT_LIMITS[workspace.plan] ?? 5;
    if (active >= limit) {
      throw new BadRequestException(`Limite de ${limit} seats do plano ${workspace.plan} atingido — faça upgrade para convidar mais pessoas`);
    }

    const existing = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId, user: { email: dto.email.toLowerCase() } },
      select: { id: true, status: true },
    });
    if (existing) throw new BadRequestException("Esta pessoa já faz parte do workspace");

    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() }, select: { id: true } });
    const member = await this.prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: user?.id ?? (await this.prisma.user.create({
          data: { email: dto.email.toLowerCase(), name: dto.email.split("@")[0], passwordHash: "INVITE_PENDING" },
          select: { id: true },
        })).id,
        baseRole: dto.role ?? "MEMBER",
        status: "INVITED",
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    // O convite é consumido em 7 dias; a limpeza roda no worker.
    await this.redis.set(`invite:${workspaceId}:${member.userId}`, JSON.stringify({ by: actorId, role: dto.role }), 7 * 86_400);
    return { ...member, expiresInDays: 7 };
  }

  async updateRole(workspaceId: string, actorId: string, role: WorkspaceRole, memberId: string, dto: UpdateMemberDto) {
    if (!can(role, "role:assign")) throw new ForbiddenException("Papel sem permissão para alterar papéis");

    const member = await this.prisma.workspaceMember.findFirst({ where: { id: memberId, workspaceId } });
    if (!member) throw new NotFoundException("Membro não encontrado neste workspace");
    if (member.baseRole === "OWNER") throw new ForbiddenException("O Owner não pode ter o papel alterado");
    if (member.userId === actorId) throw new ForbiddenException("Você não pode alterar o próprio papel");
    if (dto.role === "OWNER") throw new ForbiddenException("Transfira a propriedade do workspace em vez de promover outro Owner");

    return this.prisma.workspaceMember.update({ where: { id: memberId }, data: { baseRole: dto.role } });
  }

  async remove(workspaceId: string, role: WorkspaceRole, memberId: string) {
    if (!can(role, "member:remove")) throw new ForbiddenException("Papel sem permissão para remover membros");

    const member = await this.prisma.workspaceMember.findFirst({ where: { id: memberId, workspaceId } });
    if (!member) throw new NotFoundException("Membro não encontrado neste workspace");
    if (member.baseRole === "OWNER") throw new ForbiddenException("O Owner não pode ser removido do workspace");

    // Revoga também os acessos a espaços privados.
    await this.prisma.spaceMember.deleteMany({ where: { memberId } });
    await this.prisma.workspaceMember.delete({ where: { id: memberId } });
    return { removed: true, memberId };
  }
}
