/**
 * @fileoverview Request Context Middleware
 * @description Extracts or generates x-correlation-id, extracts x-tenant-id, and wraps execution in RequestContextService.
 */

import { Injectable, Inject, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { RequestContextService } from './request-context.service';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(
    @Inject(RequestContextService) private readonly contextService: RequestContextService,
  ) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const correlationId = (req.headers['x-correlation-id'] as string) || uuidv4();
    const tenantId = (req.headers['x-tenant-id'] as string) || undefined;
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

    // Echo correlation ID back in response headers for client tracing
    res.setHeader('x-correlation-id', correlationId);

    this.contextService.run(
      {
        correlationId,
        tenantId,
        clientIp,
        startTime: Date.now(),
      },
      () => {
        next();
      },
    );
  }
}
