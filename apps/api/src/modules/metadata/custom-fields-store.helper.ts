/**
 * @fileoverview Custom Fields PostgreSQL Persistence Helper
 * @module modules/metadata/custom-fields-store.helper
 */

import { Logger } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CustomFieldDefinition, CustomFieldType } from './custom-fields.types';

interface CustomFieldRow {
  id: string;
  entity_type: string;
  field_name: string;
  label: string;
  field_type: string;
  is_required: boolean;
  default_value: unknown;
  validation_regex: string | null;
  options: string[] | string | null;
  status: string | null;
  tenant_id: string;
  created_at: string | Date;
  updated_at: string | Date;
}

export class CustomFieldsStoreHelper {
  private readonly logger = new Logger(CustomFieldsStoreHelper.name);

  constructor(private readonly dbService?: DatabaseService) {}

  private hasDb(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  private mapRow(row: CustomFieldRow): CustomFieldDefinition & { status?: string } {
    let parsedOptions: string[] | undefined;
    if (Array.isArray(row.options)) {
      parsedOptions = row.options;
    } else if (typeof row.options === 'string') {
      try {
        const parsed = JSON.parse(row.options) as unknown;
        parsedOptions = Array.isArray(parsed) ? parsed.map(String) : undefined;
      } catch {
        parsedOptions = undefined;
      }
    }

    return {
      id: row.id,
      entityType: row.entity_type,
      fieldName: row.field_name,
      label: row.label,
      fieldType: row.field_type as CustomFieldType,
      isRequired: row.is_required,
      defaultValue: row.default_value === null ? undefined : row.default_value,
      validationRegex: row.validation_regex || undefined,
      options: parsedOptions && parsedOptions.length > 0 ? parsedOptions : undefined,
      status: row.status || 'Active',
      tenantId: row.tenant_id,
      createdAt: new Date(row.created_at).toISOString(),
      updatedAt: new Date(row.updated_at).toISOString(),
    };
  }

  async upsertField(field: CustomFieldDefinition & { status?: string }): Promise<void> {
    if (!this.hasDb()) return;
    try {
      await this.dbService!.query(
        `INSERT INTO custom_field_definitions
         (id, entity_type, field_name, label, field_type, is_required, default_value, validation_regex, options, status, tenant_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
         ON CONFLICT (tenant_id, entity_type, field_name) DO UPDATE
         SET label = EXCLUDED.label,
             field_type = EXCLUDED.field_type,
             is_required = EXCLUDED.is_required,
             default_value = EXCLUDED.default_value,
             validation_regex = EXCLUDED.validation_regex,
             options = EXCLUDED.options,
             status = EXCLUDED.status,
             updated_at = NOW()`,
        [
          field.id,
          field.entityType,
          field.fieldName,
          field.label,
          field.fieldType,
          field.isRequired,
          field.defaultValue !== undefined ? JSON.stringify(field.defaultValue) : null,
          field.validationRegex || null,
          JSON.stringify(field.options || []),
          field.status || 'Active',
          field.tenantId,
        ],
        field.tenantId,
      );
    } catch (err) {
      this.logger.warn(`[CustomFieldsStore] upsert error: ${(err as Error).message}`);
    }
  }

  async findByEntity(entityType: string, tenantId: string): Promise<(CustomFieldDefinition & { status?: string })[] | null> {
    if (!this.hasDb()) return null;
    try {
      const res = await this.dbService!.query<CustomFieldRow>(
        `SELECT * FROM custom_field_definitions
         WHERE tenant_id = $1 AND LOWER(entity_type) = LOWER($2)
         ORDER BY created_at DESC`,
        [tenantId, entityType],
        tenantId,
      );
      return res.rows.map((r) => this.mapRow(r));
    } catch (err) {
      this.logger.warn(`[CustomFieldsStore] findByEntity error: ${(err as Error).message}`);
      return null;
    }
  }

  async findAll(tenantId: string): Promise<(CustomFieldDefinition & { status?: string })[] | null> {
    if (!this.hasDb()) return null;
    try {
      const res = await this.dbService!.query<CustomFieldRow>(
        `SELECT * FROM custom_field_definitions WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => this.mapRow(r));
    } catch (err) {
      this.logger.warn(`[CustomFieldsStore] findAll error: ${(err as Error).message}`);
      return null;
    }
  }

  async findById(fieldId: string, tenantId: string): Promise<(CustomFieldDefinition & { status?: string }) | null> {
    if (!this.hasDb()) return null;
    const res = await this.dbService!.query<CustomFieldRow>(
      `SELECT * FROM custom_field_definitions WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [fieldId, tenantId],
      tenantId,
    );
    return res.rows[0] ? this.mapRow(res.rows[0]) : null;
  }

  async deleteField(fieldId: string, tenantId: string): Promise<boolean> {
    if (!this.hasDb()) return false;
    const res = await this.dbService!.query(
      `DELETE FROM custom_field_definitions WHERE id = $1 AND tenant_id = $2`,
      [fieldId, tenantId],
      tenantId,
    );
    return (res.rowCount || 0) > 0;
  }

  async saveEntityValues(
    tenantId: string,
    entityType: string,
    entityId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    if (!this.hasDb()) return data;
    await this.dbService!.query(
      `INSERT INTO entity_custom_values (id, entity_type, entity_id, custom_data, tenant_id, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW())
       ON CONFLICT (tenant_id, entity_type, entity_id) DO UPDATE
       SET custom_data = EXCLUDED.custom_data, updated_at = NOW()`,
      [entityType, entityId, JSON.stringify(data), tenantId],
      tenantId,
    );
    return data;
  }

  async getEntityValues(tenantId: string, entityType: string, entityId: string): Promise<Record<string, unknown>> {
    if (!this.hasDb()) return {};
    const res = await this.dbService!.query<{ custom_data: Record<string, unknown> }>(
      `SELECT custom_data FROM entity_custom_values
       WHERE tenant_id = $1 AND LOWER(entity_type) = LOWER($2) AND entity_id = $3 LIMIT 1`,
      [tenantId, entityType, entityId],
      tenantId,
    );
    return res.rows[0]?.custom_data || {};
  }
}
