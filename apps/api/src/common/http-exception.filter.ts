import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);
  catch(exception: unknown, host: ArgumentsHost) {
    const request = host.switchToHttp().getRequest<Request>();
    const response = host.switchToHttp().getResponse<Response>();
    const statusCode = exception instanceof HttpException ? exception.getStatus() : 500;
    let message: string | string[] = 'An unexpected error occurred';
    let error = 'Internal Server Error';
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      if (typeof body === 'string') { message = body; error = exception.name; }
      else {
        const details = body as { message?: string | string[]; error?: string };
        message = details.message ?? exception.message;
        error = details.error ?? exception.name;
      }
    } else {
      this.logger.error('Unhandled server error', exception instanceof Error ? exception.stack : undefined);
    }
    response.status(statusCode).json({ statusCode, error, message, timestamp: new Date().toISOString(), path: request.path });
  }
}
