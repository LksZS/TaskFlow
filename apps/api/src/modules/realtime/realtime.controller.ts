import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { RealtimeService } from "./realtime.service";

@ApiTags("realtime")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "realtime", version: "1" })
export class RealtimeController {
  constructor(private readonly realtime: RealtimeService) {}

  @Get("presence")
  @ApiOperation({ summary: "Usuários online no workspace (Socket.IO)" })
  presence(@CurrentUser("workspaceId") workspaceId: string) {
    return this.realtime.presence(workspaceId);
  }
}
