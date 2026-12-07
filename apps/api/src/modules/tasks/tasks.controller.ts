import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { TasksService } from "./tasks.service";
import { CreateTaskDto, UpdateTaskDto } from "./dto";

@ApiTags("tasks")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "tasks", version: "1" })
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: "Lista tarefas do workspace (sempre escopado por tenant)" })
  @ApiQuery({ name: "projectId", required: false })
  @ApiQuery({ name: "status", required: false })
  @ApiQuery({ name: "assigneeId", required: false })
  list(
    @CurrentUser("workspaceId") workspaceId: string,
    @Query("projectId") projectId?: string,
    @Query("status") status?: string,
    @Query("assigneeId") assigneeId?: string,
  ) {
    return this.tasks.list(workspaceId, { projectId, status, assigneeId });
  }

  @Get(":id")
  findOne(@CurrentUser("workspaceId") workspaceId: string, @Param("id") id: string) {
    return this.tasks.findOne(workspaceId, id);
  }

  @Post()
  @RequirePermission("task:create")
  @ApiOperation({ summary: "Cria tarefa e publica task.created via outbox" })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTaskDto) {
    return this.tasks.create(user.sub, user.workspaceId!, user.role as never, dto);
  }

  @Patch(":id")
  @RequirePermission("task:update")
  update(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateTaskDto) {
    return this.tasks.update(user.sub, user.workspaceId!, user.role as never, id, dto);
  }

  @Post(":id/move")
  @RequirePermission("task:update")
  @ApiOperation({ summary: "Move tarefa no Kanban (posição fracionária)" })
  move(
    @CurrentUser("workspaceId") workspaceId: string,
    @Param("id") id: string,
    @Body() body: { status: string; beforeId?: string; afterId?: string },
  ) {
    return this.tasks.move(workspaceId, id, body.status, body.beforeId, body.afterId);
  }

  @Delete(":id")
  @RequirePermission("task:delete")
  @ApiOperation({ summary: "Soft delete — recuperável por 30 dias" })
  remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.tasks.remove(user.workspaceId!, user.role as never, id);
  }
}
