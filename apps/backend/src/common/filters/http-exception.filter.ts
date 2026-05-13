import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { requestId?: string }>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Erro interno do servidor';
    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();
      if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse
      ) {
        message = (exceptionResponse as { message?: string | string[] }).message ?? exception.message;
      } else {
        message = exception.message;
      }
    }

    if (exception instanceof HttpException) {
      this.logger.error(`[${request.requestId ?? '-'}] ${request.method} ${request.url} -> ${status} ${message}`);
    } else {
      const err = exception instanceof Error ? exception : new Error(String(exception));
      this.logger.error(`[${request.requestId ?? '-'}] ${request.method} ${request.url} -> ${status} ${err.message}`, err.stack);
    }

    response.status(status).json({
      statusCode: status,
      message,
      requestId: request.requestId ?? null,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
