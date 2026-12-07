import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { ReportsService } from "./reports.service";

@ApiTags("reports")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "reports", version: "1" })
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get("overview")
  @RequirePermission("report:view")
  overview(@CurrentUser("workspaceId") workspaceId: string) {
    return this.reports.overview(workspaceId);
  }

  @Get("throughput")
  @RequirePermission("report:view")
  throughput(@CurrentUser("workspaceId") workspaceId: string, @Query("weeks") weeks?: string) {
    return this.reports.throughput(workspaceId, weeks ? Number(weeks) : 8);
  }
}
