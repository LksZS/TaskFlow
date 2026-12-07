import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { can, type Permission, type WorkspaceRole } from "@taskflow/shared";
import { PERMISSION_KEY } from "../decorators/require-permission.decorator";
import type { AuthenticatedUser } from "../decorators/current-user.decorator";

/**
 * RBAC hierárquico: a permissão é avaliada sobre o papel efetivo do
 * usuário no workspace resolvido pelo TenantGuard. Guests nunca herdam
 * permissões de espaços privados.
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission | undefined>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;

    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    const role = request.user?.role as WorkspaceRole | undefined;
    if (!role) throw new ForbiddenException("Workspace não informado ou sem vínculo");

    if (!can(role, required)) {
      throw new ForbiddenException(`Permissão "${required}" necessária (papel atual: ${role})`);
    }
    return true;
  }
}
