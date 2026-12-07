import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { ActivityService } from "./activity.service";

@ApiTags("activity")
@ApiBearerAuth()
@Controller({ path: "activity", version: "1" })
export class ActivityController {
  constructor(private readonly activity: ActivityService) {}

  @Get()
  @RequirePermission("report:view")
  @ApiQuery({ name: "entityType", required: false })
  @ApiQuery({ name: "actorId", required: false })
  @ApiQuery({ name: "take", required: false })
  feed(
    @CurrentUser("workspaceId") workspaceId: string,
    @Query("entityType") entityType?: string,
    @Query("actorId") actorId?: string,
    @Query("take") take?: string,
  ) {
    return this.activity.feed(workspaceId, { entityType, actorId, take: take ? Number(take) : undefined });
  }

  @Get("task/:taskId")
  forTask(@CurrentUser("workspaceId") workspaceId: string, @Param("taskId") taskId: string) {
    return this.activity.forTask(workspaceId, taskId);
  }
}
