/**
 * @fileoverview Scoped Repository Base Class (Multi-Tenant RLS & Read Replica Integration)
 * @module infrastructure/database/scoped-repository.base
 * @description
 * Domain-neutral generic repository enforcing partition-level multi-tenancy:
 * - Automatically injects tenantId from RequestContext or caller-specified override
 * - Offloads read queries (find, findById, findOne) to PostgreSQL Read Replicas
 * - Routes write mutations (create, update, delete) to Primary database under RLS
 * - Dual-mode persistence: seamlessly falls back to memory store when database pool is offline
 * - Converts camelCase domain attributes to snake_case relational columns dynamically
 *
 * @enterprise-standard MNC Multi-Tenant Partition Isolation & CQRS Read Routing Standard
 */

import { ForbiddenException, Injectable, Optional } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RequestContext } from '../../common/context/request-context';
import { DatabaseService } from './database.service';
import { mapPostgresError } from './database.exceptions';

/**
 * Baseline entity interface enforcing mandatory multi-tenant audit columns.
 */
export interface BaseEntity {
  id: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
}

@Injectable()
export abstract class ScopedRepository<T extends BaseEntity> {
  protected readonly store = new Map<string, T>();
  protected readonly entityName: string;
  protected readonly tableName?: string;

  constructor(
    entityName: string,
    tableName?: string,
    @Optional() protected readonly dbService?: DatabaseService,
  ) {
    this.entityName = entityName;
    this.tableName = tableName;
  }

  /**
   * Resolves the current tenant partition context with fail-closed security.
   *
   * @param explicitTenantId - Optional tenant identifier override.
   * @returns Active tenant partition ID.
   * @throws ForbiddenException if no tenant context is established.
   */
  protected resolveTenantId(explicitTenantId?: string): string {
    const tenantId = explicitTenantId || RequestContext.getTenantId();
    if (!tenantId) {
      throw new ForbiddenException(
        `Multi-tenant security violation: Operation on '${this.entityName}' aborted because no active tenant partition context was found.`,
      );
    }
    return tenantId;
  }

  /**
   * Retrieves all entities matching filter constraints within the current tenant partition.
   * Automatically routes via Read Replica for horizontal query scalability.
   *
   * @param filter - Partial match criteria.
   * @param explicitTenantId - Optional tenant partition override.
   * @returns Array of matched entity clones.
   */
  async find(filter: Partial<T> = {}, explicitTenantId?: string): Promise<T[]> {
    const tenantId = this.resolveTenantId(explicitTenantId);

    // Live PostgreSQL execution path when database pool is active (routed via replica)
    if (this.dbService?.getPool?.() && this.tableName) {
      try {
        const conditions: string[] = ['tenant_id = $1'];
        const values: unknown[] = [tenantId];
        let idx = 2;

        for (const [key, val] of Object.entries(filter)) {
          if (val !== undefined) {
            const col = this.toSnakeCase(key);
            conditions.push(`${col} = $${idx++}`);
            values.push(val);
          }
        }

        const sql = `SELECT * FROM ${this.tableName} WHERE ${conditions.join(' AND ')}`;
        const res = await this.dbService.queryRead<Record<string, any>>(sql, values, tenantId);

        return res.rows.map((row) => this.mapRowToEntity(row));
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          throw mapPostgresError(err, `Database query failed on table '${this.tableName}'`);
        }
        // Fall back to memory store on query error or schema discrepancy in non-production
      }
    }

    // In-memory fallback
    const results: T[] = [];
    for (const item of this.store.values()) {
      if (item.tenantId !== tenantId) {
        continue;
      }

      let matches = true;
      for (const [key, value] of Object.entries(filter)) {
        if (item[key as keyof T] !== value) {
          matches = false;
          break;
        }
      }

      if (matches) {
        results.push({ ...item });
      }
    }

    return results;
  }

  /**
   * Finds a single entity by ID, asserting ownership by the current tenant.
   * Routed via Read Replica for horizontal query scalability.
   *
   * @param id - Unique entity identifier.
   * @param explicitTenantId - Optional tenant partition override.
   * @returns The matching entity clone, or null if not found / belongs to another tenant.
   */
  async findById(id: string, explicitTenantId?: string): Promise<T | null> {
    const tenantId = this.resolveTenantId(explicitTenantId);

    // Live PostgreSQL execution path (routed via replica)
    if (this.dbService?.getPool?.() && this.tableName) {
      try {
        const sql = `SELECT * FROM ${this.tableName} WHERE id = $1 AND tenant_id = $2`;
        const res = await this.dbService.queryRead<Record<string, any>>(sql, [id, tenantId], tenantId);
        if (res.rows.length > 0) {
          return this.mapRowToEntity(res.rows[0]);
        }
        return null;
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          throw mapPostgresError(err, `Database query failed on table '${this.tableName}'`);
        }
        // Fall back to memory store in non-production
      }
    }

    const item = this.store.get(id);

    // Fail closed: Never return an entity if tenantId does not match
    if (!item || item.tenantId !== tenantId) {
      return null;
    }

    return { ...item };
  }

  /**
   * Finds the first entity matching the specified filter criteria within the current tenant.
   */
  async findOne(filter: Partial<T>, explicitTenantId?: string): Promise<T | null> {
    const results = await this.find(filter, explicitTenantId);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Creates and persists a new entity stamped with the current tenant partition and timestamps.
   * Routed strictly via Primary database node under RLS transaction scoping.
   *
   * @param data - Entity attributes to save.
   * @param explicitTenantId - Optional tenant partition override.
   * @returns Newly persisted entity clone.
   */
  async create(data: Record<string, any>, explicitTenantId?: string): Promise<T> {
    const tenantId = this.resolveTenantId(explicitTenantId);
    const id = data.id || `${this.entityName.toLowerCase()}_${uuidv4().replace(/-/g, '')}`;
    const now = new Date();

    const entity = {
      ...data,
      id,
      tenantId, // Guarantee partition integrity
      createdAt: now,
      updatedAt: now,
    } as T;

    // Persist to Primary PostgreSQL if connected
    if (this.dbService?.getPool?.() && this.tableName) {
      try {
        const cols = ['id', 'tenant_id', 'created_at', 'updated_at'];
        const vals: unknown[] = [id, tenantId, now, now];
        const placeholders = ['$1', '$2', '$3', '$4'];
        let idx = 5;

        for (const [key, val] of Object.entries(data)) {
          if (!['id', 'tenantId', 'createdAt', 'updatedAt'].includes(key) && val !== undefined) {
            cols.push(this.toSnakeCase(key));
            vals.push(typeof val === 'object' && !(val instanceof Date) ? JSON.stringify(val) : val);
            placeholders.push(`$${idx++}`);
          }
        }

        const sql = `INSERT INTO ${this.tableName} (${cols.join(', ')}) VALUES (${placeholders.join(', ')})`;
        await this.dbService.query(sql, vals, tenantId, { useReplica: false });
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          throw mapPostgresError(err, `Database insert failed on table '${this.tableName}'`);
        }
        // Fall back to memory store on transient DB issue in non-production
      }
    }

    this.store.set(id, entity);
    return { ...entity };
  }

  /**
   * Updates an existing entity within the current tenant scope.
   * Enforces immutability of the tenantId attribute to prevent partition reassignment.
   * Routed strictly via Primary database node.
   *
   * @param id - Unique entity ID.
   * @param data - Attributes to update.
   * @param explicitTenantId - Optional tenant partition override.
   * @returns Updated entity clone, or null if entity does not exist in current tenant.
   */
  async update(id: string, data: Partial<T>, explicitTenantId?: string): Promise<T | null> {
    const existing = await this.findById(id, explicitTenantId);
    if (!existing) {
      return null;
    }

    const tenantId = existing.tenantId;
    const now = new Date();

    const updated = {
      ...existing,
      ...data,
      id: existing.id,
      tenantId, // Prevent tenant partition tampering
      updatedAt: now,
    };

    if (this.dbService?.getPool?.() && this.tableName) {
      try {
        const sets: string[] = ['updated_at = $1'];
        const vals: unknown[] = [now];
        let idx = 2;

        for (const [key, val] of Object.entries(data)) {
          if (!['id', 'tenantId', 'createdAt', 'updatedAt'].includes(key) && val !== undefined) {
            sets.push(`${this.toSnakeCase(key)} = $${idx++}`);
            vals.push(typeof val === 'object' && !(val instanceof Date) ? JSON.stringify(val) : val);
          }
        }

        vals.push(id, tenantId);
        const sql = `UPDATE ${this.tableName} SET ${sets.join(', ')} WHERE id = $${idx++} AND tenant_id = $${idx++}`;
        await this.dbService.query(sql, vals, tenantId, { useReplica: false });
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          throw mapPostgresError(err, `Database update failed on table '${this.tableName}'`);
        }
        // Fall back to memory store in non-production
      }
    }

    this.store.set(id, updated);
    return { ...updated };
  }

  /**
   * Deletes an entity strictly within the current tenant scope.
   * Routed strictly via Primary database node.
   *
   * @param id - Unique entity ID.
   * @param explicitTenantId - Optional tenant partition override.
   * @returns True if deleted, false if entity not found in current tenant.
   */
  async delete(id: string, explicitTenantId?: string): Promise<boolean> {
    const existing = await this.findById(id, explicitTenantId);
    if (!existing) {
      return false;
    }

    const tenantId = existing.tenantId;

    if (this.dbService?.getPool?.() && this.tableName) {
      try {
        const sql = `DELETE FROM ${this.tableName} WHERE id = $1 AND tenant_id = $2`;
        await this.dbService.query(sql, [id, tenantId], tenantId, { useReplica: false });
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          throw mapPostgresError(err, `Database delete failed on table '${this.tableName}'`);
        }
        // Continue to memory delete in non-production
      }
    }

    return this.store.delete(id);
  }

  /**
   * Helper to convert camelCase to snake_case column names.
   */
  private toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }

  /**
   * Helper to convert snake_case column names to camelCase entity attributes.
   */
  private toCamelCase(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  /**
   * Maps a database row into an entity object.
   */
  protected mapRowToEntity(row: Record<string, any>): T {
    const entity: Record<string, any> = {};
    for (const [key, val] of Object.entries(row)) {
      const camelKey = this.toCamelCase(key);
      entity[camelKey] = val;
    }
    return entity as T;
  }
}
