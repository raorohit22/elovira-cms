/**
 * @fileoverview Policy and Permission Evaluation Engine
 * @module modules/iam/services/policy-engine.service
 * @description
 * Pure evaluation engine for fine-grained permission matching.
 * Evaluates whether a set of user permissions satisfies required operational actions.
 * Supports exact permission tokens (e.g., 'orders:create') and resource-level wildcards (e.g., 'orders:*').
 */

import { Injectable } from '@nestjs/common';

@Injectable()
export class PolicyEngineService {
  /**
   * Evaluates if the user's granted permissions satisfy all required permissions.
   *
   * @param userPermissions - Array of permissions granted to the user.
   * @param requiredPermissions - Array of permissions required by the target operation.
   * @returns True if all required permissions are satisfied.
   */
  evaluatePermissions(userPermissions: string[], requiredPermissions: string[]): boolean {
    // Global wildcard grants all permissions unconditionally
    if (userPermissions.includes('*')) {
      return true;
    }

    const permissionSet = new Set(userPermissions);

    return requiredPermissions.every((required) => {
      // 1. Direct match
      if (permissionSet.has(required)) {
        return true;
      }

      // 2. Resource-level wildcard match (e.g. 'users:*' matches 'users:delete')
      const parts = required.split(':');
      if (parts.length === 2) {
        const wildcard = `${parts[0]}:*`;
        if (permissionSet.has(wildcard)) {
          return true;
        }
      }

      return false;
    });
  }
}
