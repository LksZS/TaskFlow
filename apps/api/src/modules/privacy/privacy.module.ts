import { Module } from "@nestjs/common";
import { PrivacyController } from "./privacy.controller";
import { DsarService } from "./data-subject-requests/dsar.service";
import { RetentionService } from "./data-retention/retention.service";
import { IncidentService } from "./incident-management/incident.service";
import { ExportService } from "./data-export/export.service";
import { ConsentService } from "./consent/consent.service";

@Module({
  controllers: [PrivacyController],
  providers: [DsarService, RetentionService, IncidentService, ExportService, ConsentService],
  exports: [DsarService, RetentionService, IncidentService, ConsentService],
})
export class PrivacyModule {}
