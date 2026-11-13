/**
 * @fileoverview Standard Response Envelope Interceptor
 * @module common/interceptors/transform-response.interceptor
 * @description
 * Global HTTP response interceptor wrapping successful handler results into a uniform
 * enterprise payload envelope: `{ success: true, statusCode, data, requestId, timestamp }`.
 * Ensures predictable API response shapes for frontend SPA and mobile clients.
 */

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RequestContext } from '../context/request-context';

/**
 * Standard enterprise envelope structure for all successful REST API responses.
 */
export interface ResponseEnvelope<T> {
  success: boolean;
  statusCode: number;
  data: T;
  requestId?: string;
  timestamp: string;
}

@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ResponseEnvelope<T>>
{
  /**
   * Intercepts outgoing responses to inject standardized envelope properties.
   *
   * @param context - ExecutionContext providing access to current response.
   * @param next - CallHandler to delegate processing downstream.
   * @returns Observable emitting wrapped ResponseEnvelope.
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ResponseEnvelope<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();

    return next.handle().pipe(
      map((data) => ({
        success: true,
        statusCode: response.statusCode,
        data,
        requestId: RequestContext.getRequestId(),
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
