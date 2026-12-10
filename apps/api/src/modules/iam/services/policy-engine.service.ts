/**
 * @fileoverview Attribute & Policy Evaluation Engine
 * @module modules/iam/services/policy-engine.service
 * @description
 * Evaluates user permission arrays using the centralized colon-delimited
 * hierarchical wildcard matcher so policy evaluation matches `RbacGuard` identically.
 */

import { Injectable, Logger } from '@nestjs/common';
import { hasAllPermissions } from '../../../common/utils/permission-matcher';

@Injectable()
export class PolicyEngineService {
  private readonly logger = new Logger(PolicyEngineService.name);

  /**
   * Checks whether `userPermissions` satisfies every string in `requiredPermissions`,
   * supporting `*` and multi-segment hierarchical wildcards (`clinic:*`, `clinic:patients:*`).
   */
  evaluatePermissions(userPermissions: string[], requiredPermissions: string[]): boolean {
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }
    return hasAllPermissions(userPermissions || [], requiredPermissions);
  }
}
