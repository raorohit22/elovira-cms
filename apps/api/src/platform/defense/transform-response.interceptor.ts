/**
 * @fileoverview Enterprise Response Transformation Interceptor
 * @description
 * Envelopes all successful controller responses in a standardized enterprise payload schema.
 */

import { Injectable, Inject, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RequestContextService } from './request-context.service';

export interface EnterpriseResponseEnvelope<T> {
  success: true;
  data: T;
  meta: {
    correlationId: string;
    timestamp: string;
    durationMs?: number;
  };
}

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<
  T,
  EnterpriseResponseEnvelope<T>
> {
  constructor(
    @Inject(RequestContextService) private readonly contextService: RequestContextService,
  ) {}

  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<EnterpriseResponseEnvelope<T>> {
    const startTime = this.contextService.get()?.startTime || Date.now();

    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        meta: {
          correlationId: this.contextService.getCorrelationId(),
          timestamp: new Date().toISOString(),
          durationMs: Date.now() - startTime,
        },
      })),
    );
  }
}
