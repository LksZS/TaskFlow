import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { FoldersService } from "./folders.service";
import { CreateFolderDto } from "./dto";

@ApiTags("folders")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "folders", version: "1" })
export class FoldersController {
  constructor(private readonly folders: FoldersService) {}

  @Get()
  @ApiQuery({ name: "spaceId", required: true })
  list(@CurrentUser("workspaceId") workspaceId: string, @Query("spaceId") spaceId: string) {
    return this.folders.list(workspaceId, spaceId);
  }

  @Post()
  @RequirePermission("project:create")
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateFolderDto) {
    return this.folders.create(user.workspaceId!, user.role as never, dto);
  }

  @Delete(":id")
  @RequirePermission("project:delete")
  archive(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.folders.archive(user.workspaceId!, user.role as never, id);
  }
}
