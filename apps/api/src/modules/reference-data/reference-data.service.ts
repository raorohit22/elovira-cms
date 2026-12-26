/**
 * @fileoverview Master Data Management (MDM) & Reference Data Service (Module 22)
 * @module modules/reference-data/reference-data.service
 * @description
 * Enterprise Master Data Management (MDM) and configurable lookup taxonomy:
 * - Dynamic reference tables with category & hierarchical taxonomy metadata
 * - Platform-shared ('system') baseline lookups with strict tenant-isolated overrides
 * - Duplicate name/code prevention, lifecycle status management, and audit diff tracking
 */

import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { RequestContext } from '../../common/context/request-context';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { AuditService } from '../audit/audit.service';
import {
  ReferenceItemRecord,
  ReferenceLifecycleStatus,
  ReferenceTableRecord,
} from './reference-data.types';
import { CreateReferenceTableDto } from './dtos/create-table.dto';
import { CreateReferenceItemDto } from './dtos/create-item.dto';

function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9._-]+/g, '_');
}

function resolveStatusFields(
  status?: ReferenceLifecycleStatus,
  isActive?: boolean,
): { status: ReferenceLifecycleStatus; isActive: boolean } {
  if (status) {
    return { status, isActive: status === 'Active' };
  }
  const active = isActive !== undefined ? isActive : true;
  return { status: active ? 'Active' : 'Inactive', isActive: active };
}

@Injectable()
export class ReferenceDataService {
  private readonly logger = new Logger(ReferenceDataService.name);
  private readonly tables = new Map<string, Map<string, ReferenceTableRecord>>();
  private readonly items = new Map<string, Map<string, ReferenceItemRecord>>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  private hasDbPool(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  /** Registers a new master data lookup table schema with normalized code validation. */
  async createTable(tenantId: string, dto: CreateReferenceTableDto): Promise<ReferenceTableRecord> {
    const code = normalizeCode(dto.code);
    if (!code) {
      throw new BadRequestException('Reference table code is required');
    }

    let tenantTables = this.tables.get(tenantId);
    if (!tenantTables) {
      tenantTables = new Map();
      this.tables.set(tenantId, tenantTables);
    }
    if (tenantTables.has(code)) {
      throw new ConflictException(`Reference table with code '${code}' already exists for tenant '${tenantId}'`);
    }

    const now = new Date();
    const isGlobalShared = Boolean(dto.isGlobalShared && tenantId === 'system');
    const table: ReferenceTableRecord = {
      id: `reftbl_${crypto.randomBytes(6).toString('hex')}`,
      code,
      name: dto.name.trim(),
      description: dto.description?.trim(),
      category: dto.category?.trim() || 'general',
      icon: dto.icon?.trim(),
      isHierarchical: Boolean(dto.isHierarchical),
      isSystem: false,
      isGlobalShared,
      tenantId,
      createdAt: now,
      updatedAt: now,
    };

    if (this.hasDbPool()) {
      await this.dbService!.query(
        `INSERT INTO reference_tables
           (id, tenant_id, code, name, description, category, icon, is_hierarchical, is_system, is_global_shared)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false, $9)
         ON CONFLICT (tenant_id, code) DO NOTHING`,
        [
          table.id,
          tenantId,
          table.code,
          table.name,
          table.description || '',
          table.category,
          table.icon || null,
          table.isHierarchical,
          isGlobalShared,
        ],
        tenantId,
      );
    }

    tenantTables.set(table.code, table);
    this.logger.log(`[ReferenceDataService] Created master table '${table.name}' (${table.code}) for tenant: ${tenantId}`);
    return table;
  }

  /** Lists all tenant-owned and platform-shared master data tables for a tenant. */
  async listTables(tenantId: string): Promise<ReferenceTableRecord[]> {
    if (this.hasDbPool()) {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `SELECT * FROM reference_tables
         WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')
         ORDER BY category ASC, name ASC`,
        [tenantId],
        tenantId,
      );
      const merged = new Map<string, ReferenceTableRecord>();
      // Insert system-shared baselines first, then let tenant-owned overrides take precedence
      const sorted = [...res.rows].sort((a, b) => (a.tenant_id === tenantId ? 1 : b.tenant_id === tenantId ? -1 : 0));
      for (const r of sorted) {
        merged.set(String(r.code), {
          id: String(r.id),
          code: String(r.code),
          name: String(r.name),
          description: r.description ? String(r.description) : undefined,
          category: r.category ? String(r.category) : 'general',
          icon: r.icon ? String(r.icon) : undefined,
          isHierarchical: Boolean(r.is_hierarchical),
          isSystem: Boolean(r.is_system),
          isGlobalShared: Boolean(r.is_global_shared),
          tenantId: String(r.tenant_id),
          createdAt: new Date(String(r.created_at || Date.now())),
          updatedAt: new Date(String(r.updated_at || Date.now())),
        });
      }
      return Array.from(merged.values());
    }

    const tenantTables = this.tables.get(tenantId);
    const shared = tenantId !== 'system'
      ? Array.from(this.tables.get('system')?.values() || []).filter((t) => t.isGlobalShared)
      : [];
    const byCode = new Map<string, ReferenceTableRecord>();
    for (const t of shared) byCode.set(t.code, t);
    if (tenantTables) {
      for (const t of tenantTables.values()) byCode.set(t.code, t);
    }
    return Array.from(byCode.values());
  }

  /** Creates or updates a master data dictionary item with duplicate-label validation and audit log. */
  async upsertItem(
    tenantId: string,
    tableCode: string,
    dto: CreateReferenceItemDto,
  ): Promise<ReferenceItemRecord> {
    const normTableCode = normalizeCode(tableCode);
    const normItemCode = normalizeCode(dto.code);
    const normLabel = dto.label.trim();
    if (!normItemCode || !normLabel) {
      throw new BadRequestException('Both item code and label are required');
    }

    const existingList = await this.getItems(tenantId, normTableCode);
    const duplicateLabel = existingList.find(
      (i) => i.code !== normItemCode && i.label.trim().toLowerCase() === normLabel.toLowerCase(),
    );
    if (duplicateLabel) {
      throw new ConflictException(`Item '${normLabel}' already exists in ${normTableCode} (${duplicateLabel.code})`);
    }

    const existing = existingList.find((i) => i.code === normItemCode && i.tenantId === tenantId);
    const { status, isActive } = resolveStatusFields(dto.status, dto.isActive);
    const actorId = RequestContext.getUserId() || 'system';
    const isGlobalShared = Boolean(dto.isGlobalShared && tenantId === 'system');
    const now = new Date();
    const id = existing?.id || `itm_${crypto.randomBytes(8).toString('hex')}`;

    const item: ReferenceItemRecord = {
      id,
      tableCode: normTableCode,
      code: normItemCode,
      label: normLabel,
      description: dto.description?.trim(),
      parentCode: dto.parentCode ? normalizeCode(dto.parentCode) : undefined,
      sortOrder: dto.sortOrder !== undefined ? dto.sortOrder : existing?.sortOrder ?? existingList.length + 1,
      isActive,
      status,
      isGlobalShared: existing?.isGlobalShared ?? isGlobalShared,
      metadata: dto.metadata ?? existing?.metadata ?? {},
      tenantId,
      createdBy: existing?.createdBy || actorId,
      updatedBy: actorId,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };

    if (this.hasDbPool()) {
      await this.dbService!.query(
        `INSERT INTO reference_items
           (id, tenant_id, table_code, code, label, description, parent_code, is_active, status, is_global_shared, sort_order, metadata, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (tenant_id, table_code, code) DO UPDATE
         SET label = EXCLUDED.label,
             description = EXCLUDED.description,
             parent_code = EXCLUDED.parent_code,
             is_active = EXCLUDED.is_active,
             status = EXCLUDED.status,
             sort_order = EXCLUDED.sort_order,
             metadata = EXCLUDED.metadata,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
        [
          item.id,
          tenantId,
          normTableCode,
          item.code,
          item.label,
          item.description || null,
          item.parentCode || null,
          item.isActive,
          item.status,
          Boolean(item.isGlobalShared),
          item.sortOrder,
          JSON.stringify(item.metadata || {}),
          item.createdBy,
          actorId,
        ],
        tenantId,
      );
    }

    const mapKey = `${tenantId}:${normTableCode}`;
    let itemMap = this.items.get(mapKey);
    if (!itemMap) {
      itemMap = new Map();
      this.items.set(mapKey, itemMap);
    }
    itemMap.set(normItemCode, item);

    await this.recordAudit(tenantId, existing ? 'master.item.updated' : 'master.item.created', item.id, existing, item);
    return item;
  }

  /** Updates an existing tenant reference item by item ID or code. */
  async updateItem(
    tenantId: string,
    tableCode: string,
    itemIdOrCode: string,
    patch: Partial<CreateReferenceItemDto>,
  ): Promise<ReferenceItemRecord> {
    const normTable = normalizeCode(tableCode);
    const items = await this.getItems(tenantId, normTable);
    const target = items.find(
      (i) => i.id === itemIdOrCode || i.code === normalizeCode(itemIdOrCode),
    );
    if (!target) {
      throw new NotFoundException(`Item '${itemIdOrCode}' not found in ${normTable}`);
    }
    // Preserve platform baseline immutability: create tenant override if non-system tenant edits shared item
    const effectiveCode = patch.code ? normalizeCode(patch.code) : target.code;
    return this.upsertItem(tenantId, normTable, {
      code: effectiveCode,
      label: patch.label ?? target.label,
      description: patch.description ?? target.description,
      parentCode: patch.parentCode ?? target.parentCode,
      sortOrder: patch.sortOrder ?? target.sortOrder,
      status: patch.status ?? (patch.isActive !== undefined ? undefined : target.status),
      isActive: patch.isActive ?? target.isActive,
      isGlobalShared: target.tenantId === 'system' && tenantId === 'system' ? target.isGlobalShared : false,
      metadata: patch.metadata ?? target.metadata,
    });
  }

  /** Transitions item lifecycle status (Active / Inactive / Archived). */
  async setItemStatus(
    tenantId: string,
    tableCode: string,
    itemIdOrCode: string,
    status: ReferenceLifecycleStatus,
  ): Promise<ReferenceItemRecord> {
    return this.updateItem(tenantId, tableCode, itemIdOrCode, {
      status,
      isActive: status === 'Active',
    });
  }

  /** Safely deletes a tenant-owned item when unreferenced; blocks deletion of shared baseline records by non-system tenants. */
  async deleteItem(tenantId: string, tableCode: string, itemIdOrCode: string): Promise<{ deleted: boolean; id: string }> {
    const normTable = normalizeCode(tableCode);
    const items = await this.getItems(tenantId, normTable);
    const target = items.find((i) => i.id === itemIdOrCode || i.code === normalizeCode(itemIdOrCode));
    if (!target) {
      throw new NotFoundException(`Item '${itemIdOrCode}' not found in ${normTable}`);
    }
    if (target.tenantId !== tenantId) {
      throw new ConflictException(
        'Platform-shared reference items cannot be deleted by an organization; deactivate an organization override instead.',
      );
    }

    if (this.hasDbPool()) {
      const childRes = await this.dbService!.query<{ cnt: string }>(
        `SELECT COUNT(*)::text AS cnt FROM reference_items
         WHERE tenant_id = $1 AND table_code = $2 AND parent_code = $3`,
        [tenantId, normTable, target.code],
        tenantId,
      );
      if (Number(childRes.rows[0]?.cnt || 0) > 0) {
        throw new ConflictException(`Cannot delete '${target.label}' while child items reference it. Deactivate or archive it instead.`);
      }

      await this.dbService!.query(
        `DELETE FROM reference_items WHERE tenant_id = $1 AND id = $2`,
        [tenantId, target.id],
        tenantId,
      );
    }

    this.items.get(`${tenantId}:${normTable}`)?.delete(target.code);
    await this.recordAudit(tenantId, 'master.item.deleted', target.id, target, null);
    return { deleted: true, id: target.id };
  }

  /** Retrieves all dictionary items for a reference table, merging platform-shared baselines with tenant overrides. */
  async getItems(
    tenantId: string,
    tableCode: string,
    activeOnly = false,
    parentCode?: string,
  ): Promise<ReferenceItemRecord[]> {
    const normTableCode = normalizeCode(tableCode);
    const normParent = parentCode ? normalizeCode(parentCode) : undefined;

    if (this.hasDbPool()) {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `SELECT * FROM reference_items
         WHERE table_code = $2
           AND (tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system'))
         ORDER BY sort_order ASC, label ASC`,
        [tenantId, normTableCode],
        tenantId,
      );

      const byCode = new Map<string, ReferenceItemRecord>();
      // System rows applied first, tenant rows second so tenant overrides cleanly replace defaults
      const ordered = [...res.rows].sort((a, b) => (a.tenant_id === tenantId ? 1 : b.tenant_id === tenantId ? -1 : 0));
      for (const r of ordered) {
        byCode.set(String(r.code), {
          id: String(r.id),
          tableCode: normTableCode,
          code: String(r.code),
          label: String(r.label),
          description: r.description ? String(r.description) : undefined,
          parentCode: r.parent_code ? String(r.parent_code) : undefined,
          sortOrder: Number(r.sort_order ?? 0),
          isActive: Boolean(r.is_active),
          status: (r.status as ReferenceLifecycleStatus) || (r.is_active ? 'Active' : 'Inactive'),
          isGlobalShared: Boolean(r.is_global_shared),
          metadata: typeof r.metadata === 'string' ? JSON.parse(r.metadata) : ((r.metadata as Record<string, unknown>) || {}),
          tenantId: String(r.tenant_id),
          createdBy: r.created_by ? String(r.created_by) : undefined,
          updatedBy: r.updated_by ? String(r.updated_by) : undefined,
          createdAt: new Date(String(r.created_at || Date.now())),
          updatedAt: new Date(String(r.updated_at || Date.now())),
        });
      }

      let list = Array.from(byCode.values());
      if (activeOnly) list = list.filter((i) => i.isActive && i.status === 'Active');
      if (normParent) list = list.filter((i) => i.parentCode === normParent);
      return list.sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
    }

    const combined = new Map<string, ReferenceItemRecord>();
    if (tenantId !== 'system') {
      const sysMap = this.items.get(`system:${normTableCode}`);
      if (sysMap) {
        for (const item of sysMap.values()) {
          if (item.isGlobalShared) combined.set(item.code, item);
        }
      }
    }
    const tenantMap = this.items.get(`${tenantId}:${normTableCode}`);
    if (tenantMap) {
      for (const item of tenantMap.values()) combined.set(item.code, item);
    }

    let list = Array.from(combined.values());
    if (activeOnly) list = list.filter((i) => i.isActive && i.status === 'Active');
    if (normParent) list = list.filter((i) => i.parentCode === normParent);
    return list.sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
  }

  /** Retrieves a single lookup item by code or ID. */
  async getItem(tenantId: string, tableCode: string, itemCode: string): Promise<ReferenceItemRecord | null> {
    const items = await this.getItems(tenantId, tableCode);
    const norm = normalizeCode(itemCode);
    return items.find((i) => i.code === norm || i.id === itemCode) || null;
  }

  private async recordAudit(
    tenantId: string,
    action: string,
    resourceId: string,
    beforeState: unknown,
    afterState: unknown,
  ): Promise<void> {
    if (!this.auditService) return;
    try {
      await this.auditService.log({
        explicitTenantId: tenantId,
        actorId: RequestContext.getUserId() || 'system',
        action,
        resource: 'reference_item',
        resourceId,
        beforeState: (beforeState || undefined) as Record<string, unknown> | undefined,
        afterState: (afterState || undefined) as Record<string, unknown> | undefined,
      });
    } catch {
      // Audit degradation must not block lookup management when detached in unit specs
    }
  }
}
