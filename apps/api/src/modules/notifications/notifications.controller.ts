import { Controller, Get, Patch, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { NotificationsService } from "./notifications.service";

@ApiTags("notifications")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "notifications", version: "1" })
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@CurrentUser("sub") userId: string, @Query("unread") unread?: string) {
    return this.notifications.list(userId, unread === "true");
  }

  @Patch("read-all")
  readAll(@CurrentUser("sub") userId: string) {
    return this.notifications.markAllRead(userId);
  }
}
