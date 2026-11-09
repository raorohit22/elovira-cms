/**
 * @fileoverview Request Context Service using AsyncLocalStorage
 * @description Provides thread-safe request context propagation (Correlation ID, Tenant ID, User ID) across async boundaries.
 */

import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContextData {
  correlationId: string;
  tenantId?: string;
  userId?: string;
  clientIp?: string;
  startTime: number;
}

@Injectable()
export class RequestContextService {
  private static readonly storage = new AsyncLocalStorage<RequestContextData>();

  run<T>(data: RequestContextData, fn: () => T): T {
    return RequestContextService.storage.run(data, fn);
  }

  get(): RequestContextData | undefined {
    return RequestContextService.storage.getStore();
  }

  getCorrelationId(): string {
    return this.get()?.correlationId || 'unknown-correlation-id';
  }

  getTenantId(): string | undefined {
    return this.get()?.tenantId;
  }

  getUserId(): string | undefined {
    return this.get()?.userId;
  }

  setTenantId(tenantId: string): void {
    const store = this.get();
    if (store) {
      store.tenantId = tenantId;
    }
  }

  setUserId(userId: string): void {
    const store = this.get();
    if (store) {
      store.userId = userId;
    }
  }
}
