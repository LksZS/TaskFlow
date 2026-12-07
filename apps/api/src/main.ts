import { ValidationPipe, VersioningType } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { RequestIdInterceptor } from "./common/interceptors/request-id.interceptor";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cookieParser());
  app.enableCors({
    origin: (process.env.WEB_URL ?? "http://localhost:3000").split(","),
    credentials: true,
  });

  app.setGlobalPrefix("api");
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new RequestIdInterceptor());

  const config = new DocumentBuilder()
    .setTitle("TaskFlow API")
    .setDescription(
      "API REST do TaskFlow — gestão de projetos, tarefas, colaboração e privacidade (LGPD). Todas as rotas organizacionais exigem escopo de workspace.",
    )
    .setVersion("1.0")
    .addBearerAuth()
    .addTag("auth", "Autenticação, sessões e MFA")
    .addTag("tasks", "Tarefas, subtarefas e dependências")
    .addTag("privacy", "Direitos do titular, retenção e incidentes")
    .addTag("reports", "Indicadores e relatórios")
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port, "0.0.0.0");
  // eslint-disable-next-line no-console
  console.log(`[api] TaskFlow API ouvindo em http://0.0.0.0:${port}/api · docs em /api/docs`);
}

void bootstrap();
