import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { PermissionsService } from "./permissions.service";

@ApiTags("permissions")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "permissions", version: "1" })
export class PermissionsController {
  constructor(private readonly permissions: PermissionsService) {}

  @Get()
  @ApiOperation({ summary: "Matriz RBAC completa (papéis × permissões)" })
  matrix() {
    return this.permissions.matrix();
  }

  @Get("me")
  @ApiOperation({ summary: "Permissões efetivas do usuário autenticado no workspace atual" })
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.permissions.effective(user.workspaceId!, user.sub);
  }
}
