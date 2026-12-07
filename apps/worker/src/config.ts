export const config = {
  rabbitmqUrl: process.env.RABBITMQ_URL ?? "amqp://taskflow:taskflow@localhost:5672",
  exchange: "taskflow.events",
  queue: "taskflow.notifications",
  dlq: "taskflow.notifications.dlq",
  redisUrl: process.env.REDIS_URL,
  apiUrl: process.env.API_URL ?? "http://localhost:4000",
  retentionCron: process.env.RETENTION_CRON ?? "0 3 * * *",
  mailFrom: process.env.MAIL_FROM ?? "TaskFlow <no-reply@taskflow.com.br>",
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
};
