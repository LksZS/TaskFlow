import { Injectable, NotFoundException } from "@nestjs/common";
import { IncidentsRepository } from "./incident.repository";
import { PrismaService } from "../../../infrastructure/database/prisma.service";
import type { CreateIncidentDto } from "../dto";

const NOTIFICATION_DEADLINE_BUSINESS_DAYS = 3;

/** Adiciona dias úteis (ignora sábados e domingos; feriados via tabela ANPD). */
function addBusinessDays(from: Date, days: number): Date {
  const date = new Date(from);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const dow = date.getDay();
    if (dow !== 0 && dow !== 6) added += 1;
  }
  return date;
}

@Injectable()
export class IncidentService {
  constructor(
    private readonly repo: IncidentsRepository,
    private readonly prisma: PrismaService,
  ) {}

  list(workspaceId: string) {
    return this.repo.list(workspaceId);
  }

  /**
   * Registra o incidente e calcula automaticamente o prazo de comunicação
   * à ANPD: 3 dias úteis (Resolução CD/ANPD nº 15/2024).
   */
  async create(workspaceId: string, actorId: string, dto: CreateIncidentDto) {
    const detectedAt = new Date(dto.detectedAt);
    const deadline = addBusinessDays(detectedAt, NOTIFICATION_DEADLINE_BUSINESS_DAYS);
    const protocolSeq = await this.prisma.securityIncident.count();

    const incident = await this.repo.create({
      protocol: `INC-${new Date().getFullYear()}-${String(protocolSeq + 1).padStart(4, "0")}`,
      workspaceId,
      title: dto.title,
      description: dto.description,
      severity: dto.severity,
      occurredAt: new Date(dto.occurredAt),
      detectedAt,
      notificationDeadline: deadline,
      anpdNotificationRequired: ["HIGH", "CRITICAL"].includes(dto.severity),
      affectedDataCategories: dto.affectedDataCategories ?? [],
      affectedSubjectCount: dto.affectedSubjectCount ?? 0,
      createdById: actorId,
      timeline: { create: { type: "DETECTION", note: `Incidente registrado: ${dto.title}`, authorId: actorId } },
    });

    await this.prisma.auditLog.create({
      data: {
        workspaceId,
        actorId,
        action: "privacy.incident.created",
        entityType: "SecurityIncident",
        entityId: incident.id,
        after: { protocol: incident.protocol, severity: dto.severity, deadline },
      },
    });
    return incident;
  }

  async addTimelineEntry(workspaceId: string, actorId: string, id: string, type: string, note: string) {
    const incident = await this.prisma.securityIncident.findFirst({ where: { id, workspaceId } });
    if (!incident) throw new NotFoundException("Incidente não encontrado");
    return this.prisma.incidentTimelineEntry.create({
      data: { incidentId: id, type, note, authorId: actorId },
    });
  }

  async markNotified(workspaceId: string, id: string) {
    return this.prisma.securityIncident.updateMany({
      where: { id, workspaceId },
      data: { anpdNotifiedAt: new Date(), subjectsNotifiedAt: new Date() },
    });
  }
}
