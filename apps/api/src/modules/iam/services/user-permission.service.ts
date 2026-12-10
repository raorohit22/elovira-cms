/**
 * @fileoverview Contextual User Match Permissions Engine (Frappe User Permissions Standard)
 * @module modules/iam/services/user-permission.service
 * @description
 * Enforces dynamic row-level dimension filtering backed by PostgreSQL `user_permissions`
 * (with in-memory cache synchronization for low-latency evaluations and standalone tests).
 */

import { Injectable, Logger, ForbiddenException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import * as crypto from 'crypto';

export interface UserPermissionRule {
  id: string;
  tenantId: string;
  userId: string;
  dimension: string;
  allowedValues: string[];
  isStrict: boolean;
  createdAt: string;
}

@Injectable()
export class UserPermissionService {
  private readonly logger = new Logger(UserPermissionService.name);
  private readonly rules = new Map<string, UserPermissionRule>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Sets or replaces contextual dimension restrictions for a user in both PostgreSQL and cache.
   */
  async setPermission(
    tenantId: string,
    userId: string,
    dimension: string,
    allowedValues: string[],
    isStrict: boolean = true,
  ): Promise<UserPermissionRule> {
    const key = `${tenantId}:${userId}:${dimension}`;
    const rule: UserPermissionRule = {
      id: `uperm_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      userId,
      dimension,
      allowedValues,
      isStrict,
      createdAt: new Date().toISOString(),
    };

    this.rules.set(key, rule);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `DELETE FROM user_permissions WHERE tenant_id = $1 AND user_id = $2 AND dimension = $3`,
          [tenantId, userId, dimension],
          tenantId,
        );
        await this.dbService.query(
          `INSERT INTO user_permissions (id, tenant_id, user_id, dimension, allowed_values, is_strict, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
          [rule.id, tenantId, userId, dimension, JSON.stringify(allowedValues), isStrict],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[UserPermissionService] DB persist error: ${(err as Error).message}`);
      }
    }

    this.logger.log(`[UserPermissionService] Set match rule for ${userId} on ${dimension}: [${allowedValues.join(', ')}]`);
    return rule;
  }

  /**
   * Evaluates whether a user is permitted to access a specific dimension value.
   *
   * @throws ForbiddenException if strict restriction fails.
   */
  async evaluateAccess(
    tenantId: string,
    userId: string,
    dimension: string,
    targetValue: string,
  ): Promise<boolean> {
    const rule = await this.resolveDimensionRule(tenantId, userId, dimension);
    if (!rule) {
      return true;
    }

    const permitted = rule.allowedValues.includes(targetValue);
    if (!permitted && rule.isStrict) {
      throw new ForbiddenException(
        `Forbidden: User '${userId}' is restricted from accessing ${dimension} '${targetValue}'. Permitted: [${rule.allowedValues.join(', ')}]`,
      );
    }

    return permitted;
  }

  /**
   * Retrieves all contextual restrictions applied to a user from PostgreSQL or memory cache.
   */
  async getUserPermissions(tenantId: string, userId: string): Promise<UserPermissionRule[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<{
          id: string;
          tenant_id: string;
          user_id: string;
          dimension: string;
          allowed_values: string[];
          is_strict: boolean;
          created_at: Date;
        }>(
          `SELECT id, tenant_id, user_id, dimension, allowed_values, is_strict, created_at
           FROM user_permissions
           WHERE tenant_id = $1 AND user_id = $2
           ORDER BY created_at DESC`,
          [tenantId, userId],
          tenantId,
        );
        const mapped = res.rows.map((r) => {
          const item: UserPermissionRule = {
            id: r.id,
            tenantId: r.tenant_id,
            userId: r.user_id,
            dimension: r.dimension,
            allowedValues: Array.isArray(r.allowed_values) ? r.allowed_values : [],
            isStrict: Boolean(r.is_strict),
            createdAt: new Date(r.created_at).toISOString(),
          };
          this.rules.set(`${item.tenantId}:${item.userId}:${item.dimension}`, item);
          return item;
        });
        return mapped;
      } catch (err) {
        this.logger.warn(`[UserPermissionService] DB read fallback: ${(err as Error).message}`);
      }
    }

    return Array.from(this.rules.values()).filter(
      (r) => r.tenantId === tenantId && r.userId === userId,
    );
  }

  private async resolveDimensionRule(
    tenantId: string,
    userId: string,
    dimension: string,
  ): Promise<UserPermissionRule | undefined> {
    const key = `${tenantId}:${userId}:${dimension}`;
    const cached = this.rules.get(key);
    if (cached) {
      return cached;
    }
    const allForUser = await this.getUserPermissions(tenantId, userId);
    return allForUser.find((r) => r.dimension === dimension);
  }
}
