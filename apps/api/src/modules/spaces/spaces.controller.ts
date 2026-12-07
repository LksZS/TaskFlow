import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { SpacesService } from "./spaces.service";
import { CreateSpaceDto, UpdateSpaceDto } from "./dto";

@ApiTags("spaces")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "spaces", version: "1" })
export class SpacesController {
  constructor(private readonly spaces: SpacesService) {}

  @Get()
  @ApiOperation({ summary: "Lista espaços visíveis para o usuário (privados exigem SpaceMember)" })
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.spaces.list(user.workspaceId!, user.sub, user.role as never);
  }

  @Get(":id")
  findOne(@CurrentUser("workspaceId") workspaceId: string, @Param("id") id: string) {
    return this.spaces.findOne(workspaceId, id);
  }

  @Post()
  @RequirePermission("space:create")
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateSpaceDto) {
    return this.spaces.create(user.workspaceId!, user.role as never, dto);
  }

  @Patch(":id")
  @RequirePermission("space:update")
  update(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateSpaceDto) {
    return this.spaces.update(user.workspaceId!, user.role as never, id, dto);
  }

  @Delete(":id")
  @RequirePermission("space:delete")
  archive(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.spaces.archive(user.workspaceId!, user.role as never, id);
  }

  @Post(":id/access")
  @RequirePermission("space:manage_members")
  @ApiOperation({ summary: "Concede ou revoga acesso de um membro a um espaço privado" })
  setAccess(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") spaceId: string,
    @Body() body: { memberId: string; grant: boolean },
  ) {
    return this.spaces.setMemberAccess(user.workspaceId!, user.role as never, spaceId, body.memberId, body.grant);
  }
}
