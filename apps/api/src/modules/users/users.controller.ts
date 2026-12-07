import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { UsersService } from "./users.service";

@ApiTags("users")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "users", version: "1" })
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get("me")
  me(@CurrentUser("sub") userId: string) {
    return this.users.profile(userId);
  }

  @Patch("me")
  update(@CurrentUser("sub") userId: string, @Body() body: { name?: string; title?: string; timezone?: string }) {
    return this.users.update(userId, body);
  }

  @Get()
  list(@CurrentUser("workspaceId") workspaceId: string) {
    return this.users.listInWorkspace(workspaceId);
  }
}
