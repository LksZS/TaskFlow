export const configuration = () => ({
  env: process.env.NODE_ENV ?? "development",
  webUrl: process.env.WEB_URL ?? "http://localhost:3000",
  apiPort: Number(process.env.API_PORT ?? 4000),
  database: { url: process.env.DATABASE_URL },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessTtl: process.env.JWT_ACCESS_TTL ?? "15m",
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshTtl: process.env.JWT_REFRESH_TTL ?? "7d",
  },
  redis: { url: process.env.REDIS_URL ?? "redis://localhost:6379" },
  rabbitmq: { url: process.env.RABBITMQ_URL ?? "amqp://localhost:5672" },
  storage: {
    connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING,
    container: process.env.AZURE_STORAGE_CONTAINER ?? "taskflow-private",
  },
  privacy: {
    dsarSlaDays: 15,
    incidentNotificationBusinessDays: 3,
  },
});
