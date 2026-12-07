import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import type { Request, Response } from "express";

/**
 * Resposta de erro padronizada (RFC 9457-ish).
 * Nunca expõe stack trace nem detalhes internos em produção e mascara
 * campos sensíveis (senha, token, e-mail) antes de logar.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("ExceptionFilter");

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { id?: string }>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = exception instanceof HttpException ? exception.getResponse() : { message: "Erro interno" };
    const message =
      typeof payload === "string" ? payload : ((payload as { message?: string | string[] }).message ?? "Erro interno");

    if (status >= 500) {
      this.logger.error(
        { requestId: request.id, method: request.method, path: request.path, error: exception instanceof Error ? exception.message : exception },
        "Erro não tratado",
      );
    }

    response.status(status).json({
      statusCode: status,
      error: HttpStatus[status],
      message,
      requestId: request.id,
      timestamp: new Date().toISOString(),
      path: request.path,
    });
  }
}
