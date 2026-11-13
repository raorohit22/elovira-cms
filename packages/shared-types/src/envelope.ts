/**
 * Standard API response envelope, as emitted by apps/api's
 * TransformResponseInterceptor on success.
 *
 * NOTE: shapes here are contract-only — they mirror
 * `common/interceptors/transform-response.interceptor.ts` (success envelope)
 * and NestJS's standard `BaseExceptionFilter` shape (error envelope:
 * `{ statusCode, error, message }`). Domain-specific fields stay in
 * packages/contracts, not here.
 */

/** Successful API response envelope. */
export interface ApiSuccessEnvelope<T> {
  success: true;
  statusCode: number;
  data: T;
  requestId?: string;
  timestamp: string;
}

/** API error envelope (NestJS standard error shape). */
export interface ApiErrorEnvelope {
  statusCode: number;
  error: string;
  message: string | string[];
  /** Optional machine-readable error code (see GlobalExceptionFilter). */
  code?: string;
  /** Echoed back for log correlation. */
  requestId?: string;
}

/** Discriminated union usable at any API-response boundary. */
export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;
