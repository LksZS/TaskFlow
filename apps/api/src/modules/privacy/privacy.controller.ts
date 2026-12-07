import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { DsarService } from "./data-subject-requests/dsar.service";
import { ConsentService } from "./consent/consent.service";
import { RetentionService } from "./data-retention/retention.service";
import { IncidentService } from "./incident-management/incident.service";
import { ExportService } from "./data-export/export.service";
import {
  CreateConsentDto,
  CreateIncidentDto,
  CreatePrivacyRequestDto,
  CreateRetentionPolicyDto,
  UpdatePrivacyRequestDto,
} from "./dto";

@ApiTags("privacy")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "privacy", version: "1" })
export class PrivacyController {
  constructor(
    private readonly dsar: DsarService,
    private readonly consents: ConsentService,
    private readonly retention: RetentionService,
    private readonly incidents: IncidentService,
    private readonly exports: ExportService,
  ) {}

  @Get("requests")
  @ApiOperation({ summary: "Lista solicitações de titulares do workspace" })
  listRequests(@CurrentUser("workspaceId") workspaceId: string) {
    return this.dsar.list(workspaceId);
  }

  @Post("requests")
  @ApiOperation({ summary: "Abre DSAR — prazo legal de 15 dias, protocolo único" })
  createRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePrivacyRequestDto,
    @Req() req: Request,
  ) {
    return this.dsar.create(user.sub, user.workspaceId, dto, { ip: req.ip ?? "0.0.0.0" });
  }

  @Patch("requests/:id")
  @RequirePermission("privacy:manage")
  @ApiOperation({ summary: "Avança o status e registra evidências na auditoria" })
  updateRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: UpdatePrivacyRequestDto,
  ) {
    return this.dsar.advance(user.workspaceId!, user.sub, id, dto.status, dto.resolution);
  }

  @Get("requests/metrics")
  metrics(@CurrentUser("workspaceId") workspaceId: string) {
    return this.dsar.metrics(workspaceId);
  }

  @Get("consents")
  listConsents(@CurrentUser("sub") userId: string) {
    return this.consents.listFor(userId);
  }

  @Post("consents")
  @ApiOperation({ summary: "Registra concessão ou revogação com evidência versionada" })
  createConsent(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateConsentDto, @Req() req: Request) {
    return this.consents.record(user.sub, user.workspaceId, dto, {
      ip: req.ip ?? "0.0.0.0",
      userAgent: req.headers["user-agent"] ?? "unknown",
    });
  }

  @Get("retention")
  listRetention(@CurrentUser("workspaceId") workspaceId: string) {
    return this.retention.list(workspaceId);
  }

  @Post("retention")
  @RequirePermission("privacy:manage")
  createRetention(@CurrentUser("workspaceId") workspaceId: string, @Body() dto: CreateRetentionPolicyDto) {
    return this.retention.create(workspaceId, dto);
  }

  @Post("retention/run")
  @RequirePermission("privacy:manage")
  @ApiOperation({ summary: "Executa as políticas de retenção (idempotente, registra auditoria)" })
  runRetention(@CurrentUser("workspaceId") workspaceId: string) {
    return this.retention.run(workspaceId);
  }

  @Get("incidents")
  listIncidents(@CurrentUser("workspaceId") workspaceId: string) {
    return this.incidents.list(workspaceId);
  }

  @Post("incidents")
  @RequirePermission("privacy:manage")
  @ApiOperation({ summary: "Registra incidente e calcula prazo de 3 dias úteis (ANPD)" })
  createIncident(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateIncidentDto) {
    return this.incidents.create(user.workspaceId!, user.sub, dto);
  }

  @Post("incidents/:id/timeline")
  @RequirePermission("privacy:manage")
  addTimeline(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() body: { type: string; note: string },
  ) {
    return this.incidents.addTimelineEntry(user.workspaceId!, user.sub, id, body.type, body.note);
  }

  @Post("exports")
  @ApiOperation({ summary: "Solicita exportação assíncrona dos dados do titular (7 dias de validade)" })
  requestExport(@CurrentUser() user: AuthenticatedUser, @Body() body: { format?: "JSON" | "CSV" }) {
    return this.exports.request(user.sub, user.workspaceId, body.format ?? "JSON");
  }

  @Get("exports")
  listExports(@CurrentUser("sub") userId: string) {
    return this.exports.list(userId);
  }
}
