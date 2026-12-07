import { createServer } from "node:http";
import Redis from "ioredis";
import { Server as SocketServer } from "socket.io";
import nodemailer from "nodemailer";

/** Redis com degradação para memória quando indisponível (dev local). */
export class Cache {
  private readonly client: Redis | null;
  private readonly memory = new Map<string, { v: string; exp: number }>();

  constructor(url?: string) {
    this.client = url
      ? new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1, retryStrategy: (t) => (t > 3 ? null : 500) })
      : null;
    this.client?.on("error", () => undefined);
    void this.client?.connect().catch(() => undefined);
  }

  async get(key: string): Promise<string | null> {
    if (this.client?.status === "ready") return this.client.get(key);
    const hit = this.memory.get(key);
    if (!hit || hit.exp < Date.now()) return null;
    return hit.v;
  }

  async set(key: string, value: string, ttl = 60): Promise<void> {
    if (this.client?.status === "ready") {
      await this.client.set(key, value, "EX", ttl);
      return;
    }
    this.memory.set(key, { v: value, exp: Date.now() + ttl * 1000 });
  }

  async incr(key: string): Promise<number> {
    if (this.client?.status === "ready") return this.client.incr(key);
    const current = Number(this.memory.get(key)?.v ?? 0) + 1;
    this.memory.set(key, { v: String(current), exp: Date.now() + 3600_000 });
    return current;
  }

  /** Registro de chaves de idempotência (at-least-once → exactly-once effect). */
  async seen(messageId: string): Promise<boolean> {
    const key = `evt:seen:${messageId}`;
    if (this.client?.status === "ready") {
      const ok = await this.client.set(key, "1", "EX", 86400, "NX");
      return ok === null; // já existia
    }
    if (this.memory.has(key)) return true;
    await this.set(key, "1", 86400);
    return false;
  }
}

export class Mailer {
  private readonly transport: nodemailer.Transporter | null;

  constructor() {
    this.transport = process.env.SMTP_HOST
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT ?? 587),
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
        })
      : null;
  }

  async send(to: string, subject: string, text: string, html?: string) {
    if (!this.transport) {
      // eslint-disable-next-line no-console
      console.info(`[mailer:dry-run] → ${to} | ${subject}`);
      return;
    }
    await this.transport.sendMail({ from: process.env.MAIL_FROM, to, subject, text, html });
  }
}

/** Socket.IO server do worker: reemite eventos para os clientes conectados. */
export function createRealtimeBridge(port = Number(process.env.WORKER_PORT ?? 4001)) {
  const http = createServer();
  const io = new SocketServer(http, { cors: { origin: true, credentials: true } });
  io.on("connection", (socket) => {
    socket.on("join", (workspaceId: string) => socket.join(`ws:${workspaceId}`));
  });
  http.listen(port, "0.0.0.0");
  return {
    emit: (workspaceId: string, event: string, payload: unknown) => io.to(`ws:${workspaceId}`).emit(event, payload),
    close: () => http.close(),
  };
}
