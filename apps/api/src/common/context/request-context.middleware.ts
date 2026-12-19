/**
 * @fileoverview Request Context Initialization Middleware
 * @module common/context/request-context.middleware
 * @description
 * HTTP middleware executed as the very first step in the request processing pipeline.
 * Extracts or generates correlation IDs (`x-request-id`, `x-correlation-id`) and tenant hints,
 * populates thread-local storage via RequestContext, and injects tracing headers onto the response.
 */

import { Injectable, NestMiddleware, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { parseClientTelemetry, resolveClientNetwork } from '../utils/trusted-proxy-ip.helper';
import { RequestContext } from './request-context';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(@Optional() private readonly configService?: ConfigService) {}

  /**
   * Intercepts incoming HTTP requests to initialize distributed tracing headers,
   * resolve verified non-spoofable client IP + telemetry, and bind AsyncLocalStorage context.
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

    // 3. Resolve verified client IP & honest device telemetry under TRUST_PROXY policy
    const trustProxyRaw =
      this.configService?.get<string>('app.trustProxy') ?? process.env.TRUST_PROXY ?? 'false';
    const rawSocketIp = req.socket?.remoteAddress || req.ip;
    const network = resolveClientNetwork(rawSocketIp, req.headers, trustProxyRaw);
    const deviceTelemetry = parseClientTelemetry(req.headers, network.trustedProxyHop);

    // 4. Mount AsyncLocalStorage scope for entire downstream execution
    RequestContext.run(
      {
        requestId,
        correlationId,
        tenantId: undefined,
        ipAddress: network.clientIp,
        ipVersion: network.ipVersion,
        rawRemoteAddress: network.rawRemoteAddress,
        trustedProxyHop: network.trustedProxyHop,
        userAgent: deviceTelemetry.userAgent,
        deviceTelemetry,
        timestamp: Date.now(),
      },
      () => {
        next();
      },
    );
  }
}
