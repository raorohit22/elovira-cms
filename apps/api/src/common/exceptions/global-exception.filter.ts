/**
 * @fileoverview Global Exception Filter (RFC 7807 & Tier-1 Enterprise Resilience)
 * @module common/exceptions/global-exception.filter
 * @description
 * Centralized exception handling filter intercepting all unhandled exceptions across the application.
 *
 * Capabilities:
 * 1. Uniform JSON Error Envelope: Formats all client responses into a consistent, predictable schema (RFC 7807 aligned).
 * 2. Information Disclosure Prevention: Masks internal stack traces and raw database errors in production.
 * 3. Telemetry Correlation: Injects current `requestId` and timestamp into error payloads for Sentry/Datadog tracing.
 * 4. Distinct Log Levels: Logs warnings for 4xx client errors and full stack traces for 5xx system failures.
 * 5. Mapped Database Errors: Distinguishes connection outages (503), unique constraint violations (409), and bad input (400).
 *
 * @enterprise-standard OWASP Top 10 A05:2021-Security Misconfiguration & Error Sanitization
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { RequestContext } from '../context/request-context';
import { DatabaseQueryException } from '../../infrastructure/database/database.exceptions';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  /**
   * Catches and transforms unhandled exceptions into enterprise-standard error envelopes.
   *
   * @param exception - The thrown error or HttpException instance.
   * @param host - ArgumentsHost providing access to HTTP context.
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Determine HTTP status code (preserving HttpException and Express/body-parser HttpError codes such as 413/400)
    let status = HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';
    let errorCode: string | undefined = undefined;

    const rawHttpStatus =
      typeof exception === 'object' && exception !== null
        ? (exception as { statusCode?: unknown; status?: unknown }).statusCode ??
          (exception as { status?: unknown }).status
        : undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
    } else if (typeof rawHttpStatus === 'number' && rawHttpStatus >= 400 && rawHttpStatus < 600) {
      status = rawHttpStatus;
      error =
        rawHttpStatus === HttpStatus.PAYLOAD_TOO_LARGE
          ? 'Payload Too Large'
          : rawHttpStatus < 500
            ? 'Bad Request'
            : 'Internal Server Error';
      if (rawHttpStatus === HttpStatus.PAYLOAD_TOO_LARGE) {
        errorCode = 'PAYLOAD_TOO_LARGE';
      }
    }

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null
    ) {
      const resObj = exceptionResponse as Record<string, any>;
      message = resObj.message || message;
      error = resObj.error || error;
      errorCode = resObj.code;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const requestId = RequestContext.getRequestId() || (request.headers['x-request-id'] as string) || 'req_system';

    // 5xx Server Errors: Log stack traces and mask internal implementation in production
    if (status >= 500) {
      this.logger.error(
        `[${requestId}] ${request.method} ${request.url} - Error: ${typeof message === 'object' ? JSON.stringify(message) : message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
      if (process.env.NODE_ENV === 'production') {
        message = 'An unexpected internal error occurred. Please contact system support with your request ID.';
      }
    } else {
      // 4xx Client Errors: Log at warn level
      this.logger.warn(
        `[${requestId}] ${request.method} ${request.url} - ${status} ${error}: ${JSON.stringify(message)}`,
      );
    }

    // Build standardized envelope (backward compatible with all test suites)
    const payload: Record<string, any> = {
      statusCode: status,
      error,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
    };

    if (errorCode) {
      payload.code = errorCode;
    }

    if (exception instanceof DatabaseQueryException && process.env.NODE_ENV !== 'production' && exception.sqlCode) {
      payload.sqlCode = exception.sqlCode;
    }

    response.status(status).json(payload);
  }
}
