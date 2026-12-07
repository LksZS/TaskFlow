import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma.service";

@Injectable()
export class IncidentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(workspaceId: string) {
    return this.prisma.securityIncident.findMany({
      where: { workspaceId },
      include: { timeline: { orderBy: { createdAt: "asc" } } },
      orderBy: { detectedAt: "desc" },
    });
  }

  findById(workspaceId: string, id: string) {
    return this.prisma.securityIncident.findFirst({ where: { id, workspaceId }, include: { timeline: true } });
  }

  create(data: Record<string, unknown>) {
    return this.prisma.securityIncident.create({ data });
  }
}
