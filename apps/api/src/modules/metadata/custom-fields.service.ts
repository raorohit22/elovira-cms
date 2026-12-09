/**
 * @fileoverview Metadata and Custom Fields Service
 * @module modules/metadata/custom-fields.service
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CustomFieldDefinition, CustomFieldValidationResult } from './custom-fields.types';
import { DefineCustomFieldDto } from './dtos/define-custom-field.dto';
import { CustomFieldsStoreHelper } from './custom-fields-store.helper';

@Injectable()
export class CustomFieldsService {
  private readonly logger = new Logger(CustomFieldsService.name);
  private readonly store: CustomFieldsStoreHelper;
  private readonly fieldsStore: Map<string, CustomFieldDefinition & { status?: string }> = new Map();

  constructor(@Optional() private readonly dbService?: DatabaseService) {
    this.store = new CustomFieldsStoreHelper(dbService);
  }

  async defineField(
    dto: DefineCustomFieldDto & { status?: string },
    tenantId: string,
  ): Promise<CustomFieldDefinition & { status?: string }> {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(dto.fieldName)) {
      throw new BadRequestException(
        `Field name '${dto.fieldName}' is invalid. It must start with a letter and contain only alphanumeric characters or underscores.`,
      );
    }
    if (dto.fieldType === 'select' && (!dto.options || dto.options.length === 0)) {
      throw new BadRequestException(
        `Custom field of type 'select' must specify at least one valid option in 'options' array.`,
      );
    }

    const existingList = await this.getFieldsForEntity(dto.entityType, tenantId);
    const existing = existingList.find(
      (f) => f.fieldName.toLowerCase() === dto.fieldName.toLowerCase(),
    );
    const timestamp = new Date().toISOString();

    if (existing) {
      const updated: CustomFieldDefinition & { status?: string } = {
        ...existing,
        label: dto.label,
        fieldType: dto.fieldType,
        isRequired: dto.isRequired,
        options: dto.options,
        validationRegex: dto.validationRegex,
        defaultValue: dto.defaultValue,
        status: dto.status || (existing as { status?: string }).status || 'Active',
        updatedAt: timestamp,
      };
      this.fieldsStore.set(updated.id, updated);
      await this.store.upsertField(updated);
      this.logger.log(`[Metadata] Updated custom field '${updated.fieldName}' on '${updated.entityType}' (${tenantId})`);
      return updated;
    }

    const fieldId = `cf_${crypto.randomBytes(8).toString('hex')}`;
    const newField: CustomFieldDefinition & { status?: string } = {
      id: fieldId,
      entityType: dto.entityType,
      fieldName: dto.fieldName,
      label: dto.label,
      fieldType: dto.fieldType,
      isRequired: dto.isRequired,
      options: dto.options,
      validationRegex: dto.validationRegex,
      defaultValue: dto.defaultValue,
      status: dto.status || 'Active',
      tenantId,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.fieldsStore.set(fieldId, newField);
    await this.store.upsertField(newField);
    this.logger.log(`[Metadata] Registered custom field '${newField.fieldName}' on '${newField.entityType}' (${fieldId})`);
    return newField;
  }

  async updateFieldById(
    fieldId: string,
    patch: Partial<DefineCustomFieldDto> & { status?: string },
    tenantId: string,
  ): Promise<CustomFieldDefinition & { status?: string }> {
    const dbFound = await this.store.findById(fieldId, tenantId);
    const current = dbFound || this.fieldsStore.get(fieldId);
    if (!current || current.tenantId !== tenantId) {
      throw new NotFoundException(`Custom field '${fieldId}' not found for tenant '${tenantId}'`);
    }
    const updated: CustomFieldDefinition & { status?: string } = {
      ...current,
      entityType: patch.entityType ?? current.entityType,
      label: patch.label ?? current.label,
      fieldType: patch.fieldType ?? current.fieldType,
      isRequired: patch.isRequired ?? current.isRequired,
      options: patch.options ?? current.options,
      validationRegex: patch.validationRegex ?? current.validationRegex,
      defaultValue: patch.defaultValue !== undefined ? patch.defaultValue : current.defaultValue,
      status: patch.status ?? (current as { status?: string }).status ?? 'Active',
      updatedAt: new Date().toISOString(),
    };
    this.fieldsStore.set(updated.id, updated);
    await this.store.upsertField(updated);
    return updated;
  }

  async listAllFields(tenantId: string): Promise<(CustomFieldDefinition & { status?: string })[]> {
    const dbRows = await this.store.findAll(tenantId);
    if (dbRows) {
      dbRows.forEach((r) => this.fieldsStore.set(r.id, r));
      return dbRows;
    }
    return Array.from(this.fieldsStore.values()).filter((f) => f.tenantId === tenantId);
  }

  async getFieldsForEntity(
    entityType: string,
    tenantId: string,
  ): Promise<(CustomFieldDefinition & { status?: string })[]> {
    const dbRows = await this.store.findByEntity(entityType, tenantId);
    if (dbRows) {
      dbRows.forEach((r) => this.fieldsStore.set(r.id, r));
      return dbRows;
    }
    return Array.from(this.fieldsStore.values()).filter(
      (f) => f.tenantId === tenantId && f.entityType.toLowerCase() === entityType.toLowerCase(),
    );
  }

  async deleteField(fieldId: string, tenantId: string): Promise<{ success: boolean }> {
    const deletedInDb = await this.store.deleteField(fieldId, tenantId);
    const field = this.fieldsStore.get(fieldId);
    if (!deletedInDb && (!field || field.tenantId !== tenantId)) {
      throw new NotFoundException(`Custom field '${fieldId}' not found for tenant '${tenantId}'`);
    }
    this.fieldsStore.delete(fieldId);
    return { success: true };
  }

  async saveEntityValues(
    entityType: string,
    entityId: string,
    data: Record<string, unknown>,
    tenantId: string,
  ): Promise<Record<string, unknown>> {
    const sanitized = await this.validateOrThrow(entityType, data, tenantId);
    return this.store.saveEntityValues(tenantId, entityType, entityId, sanitized);
  }

  async getEntityValues(entityType: string, entityId: string, tenantId: string): Promise<Record<string, unknown>> {
    return this.store.getEntityValues(tenantId, entityType, entityId);
  }

  async validate(
    entityType: string,
    inputData: Record<string, unknown> = {},
    tenantId: string,
  ): Promise<CustomFieldValidationResult> {
    const definitions = await this.getFieldsForEntity(entityType, tenantId);
    const errors: string[] = [];
    const sanitizedData: Record<string, unknown> = {};

    for (const def of definitions) {
      const value = inputData[def.fieldName] ?? def.defaultValue;
      if (def.isRequired && (value === undefined || value === null || (typeof value === 'string' && value.trim() === ''))) {
        errors.push(`Field '${def.label}' (${def.fieldName}) is required.`);
        continue;
      }
      if (value === undefined || value === null) continue;
      this.validateSingleField(def, value, sanitizedData, errors);
    }

    return { isValid: errors.length === 0, sanitizedData, errors };
  }

  private validateSingleField(
    def: CustomFieldDefinition,
    value: unknown,
    sanitizedData: Record<string, unknown>,
    errors: string[],
  ): void {
    switch (def.fieldType) {
      case 'text': {
        if (typeof value !== 'string') {
          errors.push(`Field '${def.label}' must be a text string.`);
          return;
        }
        if (def.validationRegex && !new RegExp(def.validationRegex).test(value)) {
          errors.push(`Field '${def.label}' value '${value}' does not match required format pattern (${def.validationRegex}).`);
        }
        sanitizedData[def.fieldName] = value.trim();
        return;
      }
      case 'number': {
        const num = Number(value);
        if (Number.isNaN(num)) errors.push(`Field '${def.label}' must be a valid numeric value.`);
        else sanitizedData[def.fieldName] = num;
        return;
      }
      case 'boolean': {
        if (typeof value === 'boolean') sanitizedData[def.fieldName] = value;
        else if (value === 'true' || value === '1') sanitizedData[def.fieldName] = true;
        else if (value === 'false' || value === '0') sanitizedData[def.fieldName] = false;
        else errors.push(`Field '${def.label}' must be a boolean (true/false).`);
        return;
      }
      case 'date': {
        const parsed = Date.parse(String(value));
        if (Number.isNaN(parsed)) errors.push(`Field '${def.label}' must be a valid ISO-8601 date string.`);
        else sanitizedData[def.fieldName] = new Date(parsed).toISOString();
        return;
      }
      case 'select': {
        const strVal = String(value);
        if (!def.options || !def.options.includes(strVal)) {
          errors.push(`Field '${def.label}' value '${strVal}' is not valid. Allowed options: [${(def.options || []).join(', ')}].`);
        } else {
          sanitizedData[def.fieldName] = strVal;
        }
        return;
      }
      case 'json': {
        if (typeof value !== 'object') errors.push(`Field '${def.label}' must be a valid JSON object or array.`);
        else sanitizedData[def.fieldName] = value;
        return;
      }
      default:
        sanitizedData[def.fieldName] = value;
    }
  }

  async validateOrThrow(
    entityType: string,
    inputData: Record<string, unknown>,
    tenantId: string,
  ): Promise<Record<string, unknown>> {
    const result = await this.validate(entityType, inputData, tenantId);
    if (!result.isValid) {
      throw new BadRequestException({
        statusCode: 400,
        message: `Validation failed for custom fields on entity '${entityType}'`,
        errors: result.errors,
      });
    }
    return result.sanitizedData;
  }
}
