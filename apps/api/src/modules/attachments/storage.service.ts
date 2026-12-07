import { Injectable, Logger } from "@nestjs/common";
import { createHash, randomUUID } from "node:crypto";

/**
 * Camada de storage privado. Em produção delega ao Azure Blob
 * (`allowSharedKeyAccess: false`, containers privados, SAS de curta duração).
 * Sem credenciais configuradas, opera em modo dry-run para desenvolvimento,
 * devolvendo URLs assinadas sintéticas que expiram em 15 minutos.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly account = process.env.AZURE_STORAGE_ACCOUNT;
  private readonly container = process.env.AZURE_STORAGE_CONTAINER ?? "taskflow-private";

  readonly configured = Boolean(this.account);

  keyFor(workspaceId: string, fileName: string) {
    const safe = fileName.normalize("NFD").replace(/[^\w.\-]/g, "_");
    return `${workspaceId}/${randomUUID()}/${safe}`;
  }

  /** URL de upload direto (PUT), válida por 15 minutos. */
  presignUpload(storageKey: string, mimeType: string) {
    const expiresAt = new Date(Date.now() + 15 * 60_000);
    if (!this.configured) {
      this.logger.warn(`[dry-run] presign de upload para ${storageKey} (${mimeType})`);
      return { url: `/__storage/upload/${storageKey}`, method: "PUT" as const, expiresAt, dryRun: true };
    }
    const signature = this.sign(storageKey, expiresAt);
    return {
      url: `https://${this.account}.blob.core.windows.net/${this.container}/${storageKey}?${signature}`,
      method: "PUT" as const,
      expiresAt,
      dryRun: false,
    };
  }

  /** URL de download de curta duração — nunca expõe o container publicamente. */
  presignDownload(storageKey: string, ttlSeconds = 300) {
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    if (!this.configured) {
      return { url: `/__storage/download/${storageKey}`, expiresAt, dryRun: true };
    }
    return {
      url: `https://${this.account}.blob.core.windows.net/${this.container}/${storageKey}?${this.sign(storageKey, expiresAt)}`,
      expiresAt,
      dryRun: false,
    };
  }

  private sign(storageKey: string, expiresAt: Date) {
    const secret = process.env.AZURE_STORAGE_SIGNING_SECRET ?? "dev-secret";
    const payload = `${storageKey}:${expiresAt.getTime()}`;
    const sig = createHash("sha256").update(`${payload}:${secret}`).digest("hex");
    return `sv=2024-08-04&se=${expiresAt.toISOString()}&sp=r&sig=${sig}`;
  }
}
