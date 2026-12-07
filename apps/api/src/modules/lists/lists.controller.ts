import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { ListsService } from "./lists.service";
import { CreateListDto } from "./dto";

@ApiTags("lists")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "lists", version: "1" })
export class ListsController {
  constructor(private readonly lists: ListsService) {}

  @Get()
  @ApiQuery({ name: "projectId", required: true })
  list(@CurrentUser("workspaceId") workspaceId: string, @Query("projectId") projectId: string) {
    return this.lists.list(workspaceId, projectId);
  }

  @Post()
  @RequirePermission("list:create")
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateListDto) {
    return this.lists.create(user.workspaceId!, user.role as never, dto);
  }

  @Delete(":id")
  @RequirePermission("project:update")
  archive(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.lists.archive(user.workspaceId!, user.role as never, id);
  }
}
