import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { can, type WorkspaceRole } from "@taskflow/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service";
import { StorageService } from "./storage.service";
import type { ConfirmUploadDto, RequestUploadDto } from "./dto";

@Injectable()
export class AttachmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async list(workspaceId: string, taskId: string) {
    const task = await this.prisma.task.findFirst({ where: { id: taskId, workspaceId }, select: { id: true } });
    if (!task) throw new NotFoundException("Tarefa não encontrada neste workspace");

    const files = await this.prisma.attachment.findMany({
      where: { taskId, workspaceId, deletedAt: null },
      include: { uploadedBy: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    return files.map((file) => ({ ...file, downloadUrl: this.storage.presignDownload(file.storageKey).url }));
  }

  /**
   * Fluxo em duas etapas: o cliente pede a URL assinada, faz o PUT direto no
   * storage (sem trafegar bytes pela API) e depois confirma, criando o registro.
   */
  async presign(userId: string, workspaceId: string, role: WorkspaceRole, dto: RequestUploadDto) {
    if (!can(role, "attachment:upload")) throw new ForbiddenException("Papel sem permissão para anexar arquivos");

    if (dto.taskId) {
      const task = await this.prisma.task.findFirst({ where: { id: dto.taskId, workspaceId }, select: { id: true } });
      if (!task) throw new NotFoundException("Tarefa não encontrada neste workspace");
    }

    const storageKey = this.storage.keyFor(workspaceId, dto.fileName);
    const presigned = this.storage.presignUpload(storageKey, dto.mimeType);
    return { storageKey, ...presigned, uploadedById: userId };
  }

  async confirm(userId: string, workspaceId: string, dto: RequestUploadDto & ConfirmUploadDto) {
    const storageKey = dto.storageKey;
    if (!storageKey.startsWith(`${workspaceId}/`)) {
      throw new ForbiddenException("Chave de storage não pertence a este workspace");
    }
    return this.prisma.attachment.create({
      data: {
        workspaceId,
        taskId: dto.taskId ?? null,
        commentId: dto.commentId ?? null,
        uploadedById: userId,
        fileName: dto.fileName,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes,
        storageKey,
        checksum: dto.checksum,
        isPrivate: true,
      },
    });
  }

  async remove(workspaceId: string, role: WorkspaceRole, id: string) {
    const file = await this.prisma.attachment.findFirst({
      where: { id, workspaceId },
      select: { id: true, uploadedById: true, storageKey: true },
    });
    if (!file) throw new NotFoundException("Anexo não encontrado neste workspace");
    if (!can(role, "comment:moderate")) {
      throw new ForbiddenException("Apenas autores do anexo ou moderadores podem excluir");
    }
    await this.prisma.attachment.update({ where: { id }, data: { deletedAt: new Date() } });
    // A remoção física do blob é feita pelo job de retenção, após a janela legal.
    return { deleted: true, id, storageKey: file.storageKey };
  }
}
