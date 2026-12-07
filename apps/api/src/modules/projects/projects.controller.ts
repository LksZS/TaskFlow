import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { ProjectsService } from "./projects.service";

@ApiTags("projects")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "projects", version: "1" })
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@CurrentUser("workspaceId") workspaceId: string, @Query("spaceId") spaceId?: string) {
    return this.projects.list(workspaceId, spaceId);
  }

  @Post()
  @RequirePermission("project:create")
  create(@CurrentUser("workspaceId") workspaceId: string, @Body() dto: { name: string; spaceId: string; description?: string; dueDate?: string }) {
    return this.projects.create(workspaceId, dto);
  }

  @Get(":id/stats")
  stats(@CurrentUser("workspaceId") workspaceId: string, @Param("id") id: string) {
    return this.projects.stats(workspaceId, id);
  }
}
