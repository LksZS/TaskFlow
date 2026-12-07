import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { MembersService } from "./members.service";
import { InviteMemberDto, UpdateMemberDto } from "./dto";

@ApiTags("members")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "members", version: "1" })
export class MembersController {
  constructor(private readonly members: MembersService) {}

  @Get()
  @RequirePermission("member:view")
  list(@CurrentUser("workspaceId") workspaceId: string) {
    return this.members.list(workspaceId);
  }

  @Post()
  @RequirePermission("member:invite")
  @ApiOperation({ summary: "Convida por e-mail respeitando o limite de seats do plano" })
  invite(@CurrentUser() user: AuthenticatedUser, @Body() dto: InviteMemberDto) {
    return this.members.invite(user.workspaceId!, user.sub, user.role as never, dto);
  }

  @Patch(":id")
  @RequirePermission("role:assign")
  updateRole(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateMemberDto) {
    return this.members.updateRole(user.workspaceId!, user.sub, user.role as never, id, dto);
  }

  @Delete(":id")
  @RequirePermission("member:remove")
  remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.members.remove(user.workspaceId!, user.role as never, id);
  }
}
