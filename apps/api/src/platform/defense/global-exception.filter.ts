/**
 * @fileoverview Enterprise Global Exception Filter
 * @description
 * Catches all HTTP and unhandled runtime exceptions, logs sanitized error telemetry,
 * and formats consistent enterprise error responses.
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { Response } from 'express';
import { AppLoggerService } from '../logging/logger.service';
import { RequestContextService } from './request-context.service';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject(AppLoggerService) private readonly logger: AppLoggerService,
    @Inject(RequestContextService) private readonly contextService: RequestContextService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const correlationId = this.contextService.getCorrelationId();
    const tenantId = this.contextService.getTenantId();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let errorName = 'InternalServerError';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, unknown>;
        message = (obj['message'] as string | string[]) || exception.message;
        errorName = (obj['error'] as string) || exception.name;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      errorName = exception.name;
    }

    // Log the error
    const stack = exception instanceof Error ? exception.stack : undefined;
    this.logger.error(
      `[HTTP ${status}] ${Array.isArray(message) ? message.join('; ') : message}`,
      stack,
      'GlobalExceptionFilter',
      { correlationId, tenantId, status },
    );

    // Sanitize 500 messages in production
    const isProduction = process.env.NODE_ENV === 'production';
    const clientMessage =
      isProduction && status === HttpStatus.INTERNAL_SERVER_ERROR
        ? 'An unexpected error occurred. Please contact system support with correlation ID.'
        : message;

    response.status(status).json({
      success: false,
      error: {
        statusCode: status,
        error: errorName,
        message: clientMessage,
      },
      meta: {
        correlationId,
        timestamp: new Date().toISOString(),
      },
    });
  }
}
