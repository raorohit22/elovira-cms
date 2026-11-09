/**
 * @fileoverview Token Authentication Middleware
 * @description Extracts Bearer JWT tokens, validates signatures, and hydrates request.user.
 */

import { Injectable, Inject, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { RequestContextService } from './request-context.service';
import { AuthenticatedUserContext } from './current-user.decorator';

@Injectable()
export class TokenAuthMiddleware implements NestMiddleware {
  constructor(
    @Inject(RequestContextService) private readonly contextService: RequestContextService,
  ) {}

  use(req: Request, _res: Response, next: NextFunction): void {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);
    const jwtSecret = process.env.JWT_SECRET || 'elovira-enterprise-secret-key-change-in-prod';

    try {
      const decoded = jwt.verify(token, jwtSecret) as AuthenticatedUserContext;
      (req as any).user = decoded;
      if (decoded.id) {
        this.contextService.setUserId(decoded.id);
      }
      if (decoded.tenantId) {
        this.contextService.setTenantId(decoded.tenantId);
      }
    } catch {
      // Invalid token: req.user remains undefined, caught downstream by DefaultDenyAuthGuard
    }

    next();
  }
}
