/**
 * @fileoverview Bearer Token Authentication Middleware
 * @module common/guards/token-auth.middleware
 * @description
 * Inspects incoming HTTP `Authorization` headers for Bearer tokens.
 * Decodes and cryptographically verifies the token signature via `IamService.validateToken()`.
 * If valid, attaches the authenticated user entity to Express `req.user` and populates `RequestContext`.
 *
 * Designed to be resilient: If no token is provided or the token is invalid, the middleware
 * simply passes control to the next handler; downstream `DefaultDenyAuthGuard` decides whether
 * to reject or allow the request based on `@Public()` metadata.
 */

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { IamService } from '../../modules/iam/iam.service';
import { RequestContext } from '../context/request-context';

@Injectable()
export class TokenAuthMiddleware implements NestMiddleware {
  constructor(private readonly iamService: IamService) {}

  /**
   * Parses Bearer token from authorization header and populates user session.
   *
   * @param req - Express Request
   * @param res - Express Response
   * @param next - Express NextFunction
   */
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      // Validate cryptographic signature and token expiration
      const user = await this.iamService.validateToken(token);
      if (user) {
        (req as any).user = user;
        RequestContext.setUser(user);
      }
    }
    next();
  }
}
