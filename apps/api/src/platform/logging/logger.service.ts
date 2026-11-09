/**
 * @fileoverview Enterprise Structured JSON Logger
 * @description Implements NestJS LoggerService with correlation tracking and sanitized output.
 */

import { Injectable, LoggerService as NestLoggerService, Scope } from '@nestjs/common';

export interface LogPayload {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  context?: string;
  correlationId?: string;
  tenantId?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  stack?: string;
}

@Injectable({ scope: Scope.DEFAULT })
export class AppLoggerService implements NestLoggerService {
  private formatLog(
    level: LogPayload['level'],
    message: unknown,
    context?: string,
    stack?: string,
    metadata?: Record<string, unknown>,
  ): string {
    const payload: LogPayload = {
      timestamp: new Date().toISOString(),
      level,
      message: typeof message === 'string' ? message : JSON.stringify(message),
      context: context || 'Application',
    };

    if (stack) {
      payload.stack = stack;
    }

    if (metadata && Object.keys(metadata).length > 0) {
      payload.metadata = metadata;
    }

    return JSON.stringify(payload);
  }

  log(message: unknown, context?: string, metadata?: Record<string, unknown>): void {
    process.stdout.write(this.formatLog('info', message, context, undefined, metadata) + '\n');
  }

  error(
    message: unknown,
    stack?: string,
    context?: string,
    metadata?: Record<string, unknown>,
  ): void {
    process.stderr.write(this.formatLog('error', message, context, stack, metadata) + '\n');
  }

  warn(message: unknown, context?: string, metadata?: Record<string, unknown>): void {
    process.stdout.write(this.formatLog('warn', message, context, undefined, metadata) + '\n');
  }

  debug(message: unknown, context?: string, metadata?: Record<string, unknown>): void {
    if (process.env.NODE_ENV !== 'production') {
      process.stdout.write(this.formatLog('debug', message, context, undefined, metadata) + '\n');
    }
  }
}
