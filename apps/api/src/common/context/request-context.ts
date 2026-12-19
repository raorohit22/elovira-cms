/**
 * @fileoverview Request-Scoped Execution Context using AsyncLocalStorage
 * @module common/context/request-context
 * @description
 * Implements a thread-local execution context abstraction utilizing Node.js native \`AsyncLocalStorage\`.
 * Enables asynchronous propagation of critical request telemetry (correlation IDs, tenant boundaries,
 * and authenticated user identity) across deep application call stacks without requiring parameter drilling.
 *
 * @enterprise-standard MNC Enterprise Distributed Tracing & Multi-Tenant Isolation Standard
 */

import { AsyncLocalStorage } from 'async_hooks';
import { AuthenticatedUser } from '../types/auth.types';
import { HonestDeviceTelemetry } from '../utils/trusted-proxy-ip.helper';

/**
 * Metadata record stored in thread-local storage for the lifecycle of a single HTTP/RPC request.
 */
export interface RequestStore {
  /**
   * Globally unique identifier for this individual HTTP request (UUIDv4).
   */
  requestId: string;

  /**
   * Distributed tracing identifier passed across microservice boundaries.
   */
  correlationId: string;

  /**
   * Active tenant partition identifier for the current execution thread.
   */
  tenantId?: string;

  /**
   * Active authorized clinic branch identifier for the current execution thread.
   */
  branchId?: string;

  /**
   * Identity of the authenticated caller, if authenticated.
   */
  user?: AuthenticatedUser;

  /**
   * Verified client IP address resolved using configured TRUST_PROXY policy.
   */
  ipAddress?: string;

  /**
   * IP family (4 or 6) of verified client IP.
   */
  ipVersion?: 4 | 6;

  /**
   * Direct TCP peer remote address prior to trusted proxy unwrapping.
   */
  rawRemoteAddress?: string;

  /**
   * Whether the immediate peer matched the configured trusted proxy policy.
   */
  trustedProxyHop?: boolean;

  /**
   * Sanitized HTTP User-Agent string.
   */
  userAgent?: string;

  /**
   * Honest browser/OS/device classification without fake hardware fingerprinting.
   */
  deviceTelemetry?: HonestDeviceTelemetry;

  /**
   * High-resolution millisecond timestamp when the request entered the pipeline.
   */
  timestamp: number;
}

/**
 * Static facade providing access to current request metadata from any layer of the application.
 */
export class RequestContext {
  private static readonly storage = new AsyncLocalStorage<RequestStore>();

  /**
   * Executes a callback within a scoped RequestStore context.
   *
   * @param store - Initialized request metadata.
   * @param callback - Closure executed within the thread-local context.
   * @returns Result of the callback execution.
   */
  static run<R>(store: RequestStore, callback: () => R): R {
    return this.storage.run(store, callback);
  }

  /**
   * Retrieves the raw RequestStore for the current execution context.
   * @returns RequestStore if inside an active request, or undefined.
   */
  static getStore(): RequestStore | undefined {
    return this.storage.getStore();
  }

  /**
   * Extracts the unique request ID for log correlation.
   */
  static getRequestId(): string | undefined {
    return this.getStore()?.requestId;
  }

  /**
   * Extracts the current organization or tenant partition identifier.
   */
  static getTenantId(): string | undefined {
    return this.getStore()?.tenantId;
  }

  /**
   * Extracts the currently authenticated user identity.
   */
  static getUser(): AuthenticatedUser | undefined {
    return this.getStore()?.user;
  }

  /**
   * Extracts the currently authenticated user identifier.
   */
  static getUserId(): string | undefined {
    return this.getStore()?.user?.id;
  }

  /**
   * Associates an authenticated user with the active request store.
   * Unconditionally pins store.tenantId to the cryptographically verified user claim.
   */
  static setUser(user: AuthenticatedUser): void {
    const store = this.getStore();
    if (store) {
      store.user = user;
      if (user.tenantId) {
        store.tenantId = user.tenantId;
      }
    }
  }

  /**
   * Explicitly sets or updates the tenant context for the current request.
   */
  static setTenantId(tenantId: string): void {
    const store = this.getStore();
    if (store) {
      store.tenantId = tenantId;
    }
  }

  /**
   * Extracts the active authorized branch identifier for the current request.
   */
  static getBranchId(): string | undefined {
    return this.getStore()?.branchId;
  }

  /**
   * Pins the active authorized branch identifier into request context.
   */
  static setBranchId(branchId?: string): void {
    const store = this.getStore();
    if (store) {
      store.branchId = branchId;
    }
  }

  /** Returns the verified client IP address resolved under TRUST_PROXY rules. */
  static getClientIp(): string | undefined {
    return this.getStore()?.ipAddress;
  }

  /** Returns the verified client IP version (4 or 6). */
  static getIpVersion(): 4 | 6 | undefined {
    return this.getStore()?.ipVersion;
  }

  /** Returns the request User-Agent string. */
  static getUserAgent(): string | undefined {
    return this.getStore()?.userAgent;
  }

  /** Returns parsed browser/OS/edge-geo telemetry without fabricated hardware IDs. */
  static getDeviceTelemetry(): HonestDeviceTelemetry | undefined {
    return this.getStore()?.deviceTelemetry;
  }
}

