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
   *
   * @param dto - Tenant name, slug, and subscription plan.
   * @returns Newly created TenantEntity.
   * @throws ConflictException if the tenant slug is already claimed.
   */
  async createTenant(dto: CreateTenantDto): Promise<TenantEntity> {
    for (const tenant of this.tenants.values()) {
      if (tenant.slug === dto.slug) {
        throw new ConflictException(`Tenant with slug '${dto.slug}' already exists`);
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

    this.tenants.set(tenantId, tenant);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tenants (id, name, slug, plan, is_active, metadata, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, plan = EXCLUDED.plan, updated_at = EXCLUDED.updated_at`,
          [tenant.id, tenant.name, tenant.slug, tenant.plan, tenant.status === 'active', '{}', tenant.createdAt, tenant.updatedAt]
        );
      } catch (err) {
        this.logger.warn(`[TenancyService] DB tenant insert error: ${(err as Error).message}`);
      }
    }

    return tenant;
  }

  /**
   * Retrieves a tenant partition by its unique identifier.
   *
   * @param id - Tenant identifier.
   * @returns TenantEntity.
   * @throws NotFoundException if tenant does not exist.
   */
  async getTenant(id: string): Promise<TenantEntity> {
    const tenant = this.tenants.get(id);
    if (!tenant) {
      throw new NotFoundException(`Tenant '${id}' not found`);
    }
    return tenant;
  }

  /**
   * Lists all registered tenant organizations in the system.
   *
   * @returns Array of TenantEntity.
   */
  async listTenants(): Promise<TenantEntity[]> {
    return Array.from(this.tenants.values());
  }
}
