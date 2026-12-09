/**
 * @fileoverview Request Context Initialization Middleware
 * @module common/context/request-context.middleware
 * @description
 * HTTP middleware executed as the very first step in the request processing pipeline.
 * Extracts or generates correlation IDs (`x-request-id`, `x-correlation-id`) and tenant hints,
 * populates thread-local storage via RequestContext, and injects tracing headers onto the response.
 */

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { RequestContext } from './request-context';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  /**
   * Intercepts incoming HTTP requests to initialize distributed tracing headers
   * and bind AsyncLocalStorage context.
   *
   * @param req - Express incoming request
   * @param res - Express outgoing response
   * @param next - Express next middleware function
   */
  use(req: Request, res: Response, next: NextFunction): void {
    // 1. Resolve or generate unique request and correlation identifiers.
    // Never trust raw x-tenant-id into AsyncLocalStorage before JWT verification.
    const requestId = (req.headers['x-request-id'] as string) || uuidv4();
    const correlationId = (req.headers['x-correlation-id'] as string) || requestId;

    // 2. Mirror identifiers back on the response headers for client-side debugging
    res.setHeader('x-request-id', requestId);
    res.setHeader('x-correlation-id', correlationId);

    // 3. Mount AsyncLocalStorage scope for entire downstream execution
    RequestContext.run(
      {
        requestId,
        correlationId,
        tenantId: undefined,
        timestamp: Date.now(),
      },
      () => {
        next();
      },
    );
  }
}
