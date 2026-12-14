/**
 * @fileoverview Multi-Tenant Organization Lifecycle Service
 * @module modules/tenancy/tenancy.service
 * @description
 * Manages tenant registration, partition provisioning, and subscription tier status.
 * Ensures slug uniqueness and isolates organizational boundaries.
 */

import { Injectable, ConflictException, NotFoundException, Optional, Logger } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { v4 as uuidv4 } from 'uuid';
import { CreateTenantDto } from './dtos/create-tenant.dto';

/**
 * Tenant / Organization partition entity.
 */
export interface TenantEntity {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: 'active' | 'suspended' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class TenancyService {
  private readonly logger = new Logger(TenancyService.name);
  private readonly tenants = new Map<string, TenantEntity>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Provisions a new tenant partition within the platform.
   */
  async createTenant(dto: CreateTenantDto): Promise<TenantEntity> {
    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tenants WHERE slug = $1 LIMIT 1`,
        [dto.slug],
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Tenant with slug '${dto.slug}' already exists`);
      }
    } else {
      for (const tenant of this.tenants.values()) {
        if (tenant.slug === dto.slug) {
          throw new ConflictException(`Tenant with slug '${dto.slug}' already exists`);
        }
      }
    }

    const tenantId = `tenant_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const now = new Date();

    const tenant: TenantEntity = {
      id: tenantId,
      name: dto.name,
      slug: dto.slug,
      plan: dto.plan || 'standard',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO tenants (id, name, slug, plan, is_active, metadata, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, plan = EXCLUDED.plan, updated_at = EXCLUDED.updated_at`,
        [tenant.id, tenant.name, tenant.slug, tenant.plan, true, '{}', tenant.createdAt, tenant.updatedAt],
      );
    }

    this.tenants.set(tenantId, tenant);
    return tenant;
  }

  /**
   * Retrieves a tenant partition authoritatively from PostgreSQL (or memory fallback).
   */
  async getTenant(id: string): Promise<TenantEntity> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        name: string;
        slug: string;
        plan: string;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>(
        `SELECT id, name, slug, plan, is_active, created_at, updated_at FROM tenants WHERE id = $1 LIMIT 1`,
        [id],
      );
      const row = res.rows[0];
      if (!row) {
        throw new NotFoundException(`Tenant '${id}' not found`);
      }
      return {
        id: String(row.id),
        name: String(row.name),
        slug: String(row.slug),
        plan: String(row.plan || 'standard'),
        status: row.is_active ? 'active' : 'suspended',
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    }

    const tenant = this.tenants.get(id);
    if (!tenant) {
      throw new NotFoundException(`Tenant '${id}' not found`);
    }
    return tenant;
  }

  /**
   * Lists all registered tenant organizations from PostgreSQL (or memory fallback).
   */
  async listTenants(): Promise<TenantEntity[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        name: string;
        slug: string;
        plan: string;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>(`SELECT id, name, slug, plan, is_active, created_at, updated_at FROM tenants ORDER BY created_at ASC`);
      return res.rows.map((row) => ({
        id: String(row.id),
        name: String(row.name),
        slug: String(row.slug),
        plan: String(row.plan || 'standard'),
        status: row.is_active ? 'active' : 'suspended',
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    }

    return Array.from(this.tenants.values());
  }
}
