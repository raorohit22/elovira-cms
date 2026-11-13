/**
 * Liveness/readiness contract shared by API health endpoints and any
 * infrastructure probes (Docker HEALTHCHECK, load balancers).
 */

export type HealthStatus = 'healthy' | 'degraded' | 'down';

export interface HealthProbeResponse {
  status: HealthStatus;
  /** Epoch milliseconds. */
  timestamp: string;
  /** Component-level detail (e.g. database, redis). Opaque to consumers. */
  components?: Record<string, HealthStatus>;
}
