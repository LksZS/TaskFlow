import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import type { AuthenticatedUser } from "../decorators/current-user.decorator";

/**
 * Garante que todo request organizacional carregue um workspaceId do qual
 * o usuário é membro ATIVO. O workspaceId vem do header `x-workspace-id`
 * ou do path, nunca do corpo da requisição.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const user = request.user;
    if (!user) return false;

    const workspaceId =
      (request.headers["x-workspace-id"] as string | undefined) ??
      (request.params as Record<string, string>).workspaceId;

    if (!workspaceId) throw new ForbiddenException("Header x-workspace-id obrigatório");

    const membership = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId: user.sub } },
      select: { baseRole: true, status: true },
    });

    if (!membership || membership.status !== "ACTIVE") {
      throw new ForbiddenException("Sem acesso a este workspace");
    }

    user.workspaceId = workspaceId;
    user.role = membership.baseRole;
    return true;
  }
}
