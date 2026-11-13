/**
 * @fileoverview Metadata and Custom Fields Service
 * @module modules/metadata/custom-fields.service
 * @description
 * Enterprise engine for runtime entity schema extensibility modeled after Frappe DocType Custom Fields.
 * Allows organizations to attach typed, validated custom attributes to standard core platform
 * entities without requiring database migrations or code redeployment.
 *
 * Capabilities:
 * - Runtime field definition (text, number, boolean, date, select, json).
 * - Multi-tenant scoping ensuring tenant A cannot see or pollute tenant B's schemas.
 * - Strict type assertion, regex pattern verification, and mandatory field enforcement.
 * - Seamless integration with PostgreSQL JSONB columns.
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  CustomFieldDefinition,
  CustomFieldValidationResult,
} from './custom-fields.types';
import { DefineCustomFieldDto } from './dtos/define-custom-field.dto';

@Injectable()
export class CustomFieldsService {
  private readonly logger = new Logger(CustomFieldsService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * High-speed storage for registered custom field definitions indexed by field ID.
   * Maps to \`custom_field_definitions\` database table in PostgreSQL.
   */
  private readonly fieldsStore: Map<string, CustomFieldDefinition> = new Map();

  /**
   * Registers or updates a dynamic custom field definition for an entity.
   *
   * @param dto - Schema properties, validation rules, and UI label for the field.
   * @param tenantId - Multi-tenant partition identifier.
   * @returns The persisted CustomFieldDefinition.
   * @throws BadRequestException if the field name is invalid or options are missing for select type.
   */
  async defineField(
    dto: DefineCustomFieldDto,
    tenantId: string,
  ): Promise<CustomFieldDefinition> {
    // Validate field name conforms to safe property identifier rules
    const keyRegex = /^[a-zA-Z][a-zA-Z0-9_]*$/;
    if (!keyRegex.test(dto.fieldName)) {
      throw new BadRequestException(
        `Field name '${dto.fieldName}' is invalid. It must start with a letter and contain only alphanumeric characters or underscores.`,
      );
    }

    // Select type fields must have at least one valid option configured
    if (dto.fieldType === 'select' && (!dto.options || dto.options.length === 0)) {
      throw new BadRequestException(
        `Custom field of type 'select' must specify at least one valid option in 'options' array.`,
      );
    }

    // Check for duplicate fieldName on same entityType within this tenant
    const existing = Array.from(this.fieldsStore.values()).find(
      (f) =>
        f.tenantId === tenantId &&
        f.entityType.toLowerCase() === dto.entityType.toLowerCase() &&
        f.fieldName.toLowerCase() === dto.fieldName.toLowerCase(),
    );

    const timestamp = new Date().toISOString();

    if (existing) {
      // Update existing definition
      existing.label = dto.label;
      existing.fieldType = dto.fieldType;
      existing.isRequired = dto.isRequired;
      existing.options = dto.options;
      existing.validationRegex = dto.validationRegex;
      existing.defaultValue = dto.defaultValue;
      existing.updatedAt = timestamp;
      this.fieldsStore.set(existing.id, existing);

      this.logger.log(
        `[Metadata] Updated custom field '${existing.fieldName}' on entity '${existing.entityType}' (Tenant: ${tenantId})`,
      );
      return existing;
    }

    const fieldId = `cf_${crypto.randomBytes(8).toString('hex')}`;
    const newField: CustomFieldDefinition = {
      id: fieldId,
      entityType: dto.entityType,
      fieldName: dto.fieldName,
      label: dto.label,
      fieldType: dto.fieldType,
      isRequired: dto.isRequired,
      options: dto.options,
      validationRegex: dto.validationRegex,
      defaultValue: dto.defaultValue,
      tenantId,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.fieldsStore.set(fieldId, newField);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO custom_field_definitions (id, entity_type, field_name, label, field_type, is_required, default_value, validation_regex, options, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
           ON CONFLICT (id) DO UPDATE
           SET label = EXCLUDED.label, field_type = EXCLUDED.field_type, is_required = EXCLUDED.is_required,
               default_value = EXCLUDED.default_value, validation_regex = EXCLUDED.validation_regex, options = EXCLUDED.options, updated_at = NOW()`,
          [newField.id, newField.entityType, newField.fieldName, newField.label, newField.fieldType, newField.isRequired, JSON.stringify(newField.defaultValue || null), newField.validationRegex || null, JSON.stringify(newField.options || []), tenantId]
        );
      } catch (err) {
        this.logger.warn(`[CustomFieldsService] DB insert error: ${(err as Error).message}`);
      }
    }

    this.logger.log(
      `[Metadata] Registered custom field '${newField.fieldName}' (${newField.fieldType}) on entity '${newField.entityType}' (ID: ${fieldId}, Tenant: ${tenantId})`,
    );

    return newField;
  }

  /**
   * Retrieves all custom field definitions registered for a given entity type within a tenant.
   *
   * @param entityType - Target entity name (e.g., 'User', 'Department').
   * @param tenantId - Multi-tenant partition identifier.
   * @returns Array of registered CustomFieldDefinition objects.
   */
  async getFieldsForEntity(
    entityType: string,
    tenantId: string,
  ): Promise<CustomFieldDefinition[]> {
    return Array.from(this.fieldsStore.values()).filter(
      (f) =>
        f.tenantId === tenantId &&
        f.entityType.toLowerCase() === entityType.toLowerCase(),
    );
  }

  /**
   * Removes a custom field definition by identifier.
   *
   * @param fieldId - Field identifier to delete.
   * @param tenantId - Multi-tenant partition identifier.
   * @throws NotFoundException if field does not exist or belongs to another tenant.
   */
  async deleteField(
    fieldId: string,
    tenantId: string,
  ): Promise<{ success: boolean }> {
    const field = this.fieldsStore.get(fieldId);
    if (!field || field.tenantId !== tenantId) {
      throw new NotFoundException(
        `Custom field '${fieldId}' not found for tenant '${tenantId}'`,
      );
    }
    this.fieldsStore.delete(fieldId);
    this.logger.log(
      `[Metadata] Deleted custom field '${field.fieldName}' on entity '${field.entityType}' (Tenant: ${tenantId})`,
    );
    return { success: true };
  }

  /**
   * Validates and sanitizes dynamic custom field values against registered metadata schemas.
   *
   * Verification steps:
   * 1. Mandatory field checks (rejects undefined/null/empty strings).
   * 2. Primitive and composite type matching (text, number, boolean, date, select, json).
   * 3. Select enumerations validation.
   * 4. Regular expression constraints.
   * 5. Fallback assignment of default values.
   *
   * @param entityType - Entity type being validated.
   * @param inputData - Raw JSON key-value map submitted by the client.
   * @param tenantId - Multi-tenant partition identifier.
   * @returns CustomFieldValidationResult containing validity flag, error collection, and sanitized payload.
   */
  async validate(
    entityType: string,
    inputData: Record<string, unknown> = {},
    tenantId: string,
  ): Promise<CustomFieldValidationResult> {
    const definitions = await this.getFieldsForEntity(entityType, tenantId);
    const errors: string[] = [];
    const sanitizedData: Record<string, unknown> = {};

    for (const def of definitions) {
      let value = inputData[def.fieldName];

      // Step 1: Check Default Value if missing
      if (value === undefined || value === null) {
        if (def.defaultValue !== undefined) {
          value = def.defaultValue;
        }
      }

      // Step 2: Enforce Required Field Constraint
      if (def.isRequired) {
        if (
          value === undefined ||
          value === null ||
          (typeof value === 'string' && value.trim() === '')
        ) {
          errors.push(`Field '${def.label}' (${def.fieldName}) is required.`);
          continue;
        }
      }

      // If optional and not provided, skip type checks
      if (value === undefined || value === null) {
        continue;
      }

      // Step 3: Validate Field Types
      switch (def.fieldType) {
        case 'text': {
          if (typeof value !== 'string') {
            errors.push(`Field '${def.label}' must be a text string.`);
          } else {
            // Validate regex if configured
            if (def.validationRegex) {
              const reg = new RegExp(def.validationRegex);
              if (!reg.test(value)) {
                errors.push(
                  `Field '${def.label}' value '${value}' does not match required format pattern (${def.validationRegex}).`,
                );
              }
            }
            sanitizedData[def.fieldName] = value.trim();
          }
          break;
        }

        case 'number': {
          const num = Number(value);
          if (isNaN(num)) {
            errors.push(`Field '${def.label}' must be a valid numeric value.`);
          } else {
            sanitizedData[def.fieldName] = num;
          }
          break;
        }

        case 'boolean': {
          if (typeof value === 'boolean') {
            sanitizedData[def.fieldName] = value;
          } else if (value === 'true' || value === '1') {
            sanitizedData[def.fieldName] = true;
          } else if (value === 'false' || value === '0') {
            sanitizedData[def.fieldName] = false;
          } else {
            errors.push(`Field '${def.label}' must be a boolean (true/false).`);
          }
          break;
        }

        case 'date': {
          const parsed = Date.parse(String(value));
          if (isNaN(parsed)) {
            errors.push(`Field '${def.label}' must be a valid ISO-8601 date string.`);
          } else {
            sanitizedData[def.fieldName] = new Date(parsed).toISOString();
          }
          break;
        }

        case 'select': {
          const strVal = String(value);
          if (!def.options || !def.options.includes(strVal)) {
            errors.push(
              `Field '${def.label}' value '${strVal}' is not valid. Allowed options: [${(def.options || []).join(', ')}].`,
            );
          } else {
            sanitizedData[def.fieldName] = strVal;
          }
          break;
        }

        case 'json': {
          if (typeof value !== 'object') {
            errors.push(`Field '${def.label}' must be a valid JSON object or array.`);
          } else {
            sanitizedData[def.fieldName] = value;
          }
          break;
        }

        default:
          sanitizedData[def.fieldName] = value;
      }
    }

    return {
      isValid: errors.length === 0,
      sanitizedData,
      errors,
    };
  }

  /**
   * Helper that validates custom fields and throws BadRequestException immediately
   * if any schema rule is violated. Suitable for HTTP request pipeline interception.
   */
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
