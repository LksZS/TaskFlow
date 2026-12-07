import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { CommentsService } from "./comments.service";
import { CreateCommentDto, UpdateCommentDto } from "./dto";

@ApiTags("comments")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "tasks/:taskId/comments", version: "1" })
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get()
  list(@CurrentUser("workspaceId") workspaceId: string, @Param("taskId") taskId: string) {
    return this.comments.list(workspaceId, taskId);
  }

  @Post()
  @RequirePermission("comment:create")
  create(@CurrentUser() user: AuthenticatedUser, @Param("taskId") taskId: string, @Body() dto: CreateCommentDto) {
    return this.comments.create(user.sub, user.workspaceId!, user.role as never, taskId, dto);
  }

  @Patch(":id")
  update(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateCommentDto) {
    return this.comments.update(user.sub, user.workspaceId!, user.role as never, id, dto);
  }

  @Delete(":id")
  remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.comments.remove(user.sub, user.workspaceId!, user.role as never, id);
  }
}
