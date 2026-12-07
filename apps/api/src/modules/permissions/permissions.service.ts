import { Injectable } from "@nestjs/common";
import { PERMISSIONS, ROLE_PERMISSIONS, WORKSPACE_ROLES, can, type Permission, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";

/**
 * Fonte única de verdade do RBAC. O frontend usa esta matriz para esconder
 * ações; o backend usa a mesma função `can()` — nunca duplica regra.
 */
@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  matrix() {
    return {
      roles: WORKSPACE_ROLES,
      permissions: PERMISSIONS,
      grants: ROLE_PERMISSIONS,
    };
  }

  /** Permissões efetivas do usuário no workspace, incluindo papéis customizados. */
  async effective(workspaceId: string, userId: string) {
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      include: { role: { include: { permissions: true } } },
    });
    if (!member || member.status !== "ACTIVE") return { role: null, permissions: [] as Permission[] };

    if (member.baseRole === "OWNER") return { role: member.baseRole, permissions: PERMISSIONS };

    const base = ROLE_PERMISSIONS[member.baseRole as WorkspaceRole];
    const basePermissions = base === "*" ? PERMISSIONS : base;
    // Papéis customizados somam permissões — nunca removem as herdadas do papel base.
    const custom = (member.role?.permissions ?? []).map((p) => p.permission as Permission);
    const merged = Array.from(new Set([...basePermissions, ...custom]));

    return { role: member.baseRole, permissions: merged };
  }

  /** Verificação pontual usada por serviços que precisam checar outro escopo. */
  check(role: WorkspaceRole, permission: Permission) {
    return { role, permission, granted: can(role, permission) };
  }
}
