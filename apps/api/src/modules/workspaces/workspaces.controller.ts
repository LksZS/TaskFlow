import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { WorkspacesService } from "./workspaces.service";

@ApiTags("workspaces")
@ApiBearerAuth()
@Controller({ path: "workspaces", version: "1" })
export class WorkspacesController {
  constructor(private readonly workspaces: WorkspacesService) {}

  @Get()
  @ApiOperation({ summary: "Workspaces do usuário autenticado" })
  list(@CurrentUser("sub") userId: string) {
    return this.workspaces.listFor(userId);
  }

  @Get("current")
  @UseGuards(TenantGuard)
  @ApiOperation({ summary: "Detalhe do workspace do contexto + permissões efetivas" })
  current(@CurrentUser() user: AuthenticatedUser) {
    return this.workspaces.detail(user.workspaceId!, user.role!);
  }

  @Get("seats")
  @UseGuards(TenantGuard)
  seatUsage(@CurrentUser("workspaceId") workspaceId: string) {
    return this.workspaces.seatsUsage(workspaceId);
  }

  @Post("invites")
  @UseGuards(TenantGuard)
  @RequirePermission("member:invite")
  @ApiOperation({ summary: "Convida membro respeitando o limite de seats do plano" })
  invite(@CurrentUser() user: AuthenticatedUser, @Body() dto: { email: string; role: string; message?: string }) {
    return this.workspaces.invite(user.workspaceId!, user.sub, dto);
  }
}
