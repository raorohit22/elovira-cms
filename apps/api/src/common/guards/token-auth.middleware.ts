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

import { Injectable, NestMiddleware, Optional } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { IamService } from '../../modules/iam/iam.service';
import { ApiKeyService } from '../../modules/iam/services/api-key.service';
import { RequestContext } from '../context/request-context';
import { AuthenticatedUser } from '../types/auth.types';

@Injectable()
export class TokenAuthMiddleware implements NestMiddleware {
  constructor(
    private readonly iamService: IamService,
    @Optional() private readonly apiKeyService?: ApiKeyService,
  ) {}

  /**
   * Parses Bearer JWTs or Machine API keys (`x-api-key` / `ApiKey ak_live_...`)
   * and populates authenticated identity into Express request and `RequestContext`.
   */
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const authHeader = req.headers['authorization'];
    const apiKeyHeader = typeof req.headers['x-api-key'] === 'string' ? req.headers['x-api-key'].trim() : '';

    const rawApiKey =
      apiKeyHeader
      || (authHeader?.startsWith('ApiKey ') ? authHeader.substring(7).trim() : '')
      || (authHeader?.startsWith('Bearer ak_live_') ? authHeader.substring(7).trim() : '');

    if (rawApiKey && this.apiKeyService) {
      const validated = await this.apiKeyService.validateApiKey(rawApiKey);
      if (validated.isValid && validated.tenantId && validated.keyId) {
        const keyUser: AuthenticatedUser = {
          id: `apikey:${validated.keyId}`,
          email: `api-key+${validated.keyId}@system.local`,
          tenantId: validated.tenantId,
          roles: ['role_api_key'],
          permissions: (validated.permissions || []).filter((p) => p !== '*'),
          isSuperAdmin: false,
        };
        (req as Request & { user?: AuthenticatedUser }).user = keyUser;
        RequestContext.setUser(keyUser);
        next();
        return;
      }
    }

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      const rawBranch = req.headers['x-branch-id'];
      const branchHint = Array.isArray(rawBranch) ? rawBranch[0] : rawBranch;
      const requestedBranch = typeof branchHint === 'string' && branchHint.trim() ? branchHint.trim() : undefined;
      const user = await this.iamService.validateToken(token, requestedBranch);
      if (user) {
        (req as Request & { user?: AuthenticatedUser }).user = user;
        RequestContext.setUser(user);
      }
    }
    next();
  }
}
