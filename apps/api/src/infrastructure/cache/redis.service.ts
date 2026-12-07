import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";

/**
 * Cache, sessões e presença. Em desenvolvimento, degrada graciosamente
 * para um Map em memória se o Redis não estiver disponível.
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis | null;
  private readonly memory = new Map<string, { value: string; expiresAt: number }>();

  constructor() {
    const url = process.env.REDIS_URL;
    if (!url) {
      this.client = null;
      return;
    }
    this.client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1000)),
    });
    this.client.on("error", (err) => this.logger.warn(`Redis indisponível (${err.message}) — usando fallback em memória`));
    this.client.connect().catch(() => undefined);
  }

  async get(key: string): Promise<string | null> {
    if (this.client?.status === "ready") return this.client.get(key);
    const hit = this.memory.get(key);
    if (!hit) return null;
    if (hit.expiresAt < Date.now()) {
      this.memory.delete(key);
      return null;
    }
    return hit.value;
  }

  async set(key: string, value: string, ttlSeconds = 60): Promise<void> {
    if (this.client?.status === "ready") {
      await this.client.set(key, value, "EX", ttlSeconds);
      return;
    }
    this.memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async del(...keys: string[]): Promise<void> {
    if (this.client?.status === "ready") {
      await this.client.del(...keys);
      return;
    }
    keys.forEach((k) => this.memory.delete(k));
  }

  get redis() {
    return this.client;
  }

  async onModuleDestroy() {
    await this.client?.quit().catch(() => undefined);
  }
}
