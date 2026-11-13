/**
 * @fileoverview Metadata & Dynamic Custom Fields Type Definitions
 * @module modules/metadata/custom-fields.types
 * @description
 * Defines domain-neutral contracts for dynamic entity attribute extensibility.
 * Emulates the flexibility of Frappe's DocType Custom Field engine without compromising
 * enterprise type-safety, tenant isolation, or JSONB indexing in PostgreSQL.
 */

/**
 * Supported data types for dynamically registered entity custom fields.
 */
export type CustomFieldType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'date'
  | 'select'
  | 'json';

/**
 * Metadata definition specifying the validation rules, presentation label,
 * and constraints for an extensible entity field.
 */
export interface CustomFieldDefinition {
  /**
   * Unique identifier of the field definition (e.g., 'cf_4f89d31c').
   */
  id: string;

  /**
   * Target entity or document name to which this field is dynamically bound
   * (e.g., 'User', 'Department', 'Organization', 'Contract').
   */
  entityType: string;

  /**
   * Technical field key used as the JSON attribute property (e.g., 'costCenterCode', 'taxId').
   */
  fieldName: string;

  /**
   * Human-friendly label rendered in administration consoles and form generators.
   */
  label: string;

  /**
   * Type of data accepted by this custom field.
   */
  fieldType: CustomFieldType;

  /**
   * Whether the field is mandatory when saving or validating the host entity.
   */
  isRequired: boolean;

  /**
   * Allowed option values when fieldType is 'select'.
   */
  options?: string[];

  /**
   * Optional regular expression pattern string for validating string inputs.
   */
  validationRegex?: string;

  /**
   * Optional fallback value used if none is provided on document creation.
   */
  defaultValue?: unknown;

  /**
   * Multi-tenant partition identifier.
   */
  tenantId: string;

  /**
   * Timestamp when the field schema definition was registered.
   */
  createdAt: string;

  /**
   * Timestamp when the field schema definition was last updated.
   */
  updatedAt: string;
}

/**
 * Result returned after performing schema validation on a custom fields payload.
 */
export interface CustomFieldValidationResult {
  /**
   * Indicates whether all custom fields satisfied registered schema constraints.
   */
  isValid: boolean;

  /**
   * Cleaned and cast payload conforming to the custom field type definitions.
   */
  sanitizedData: Record<string, unknown>;

  /**
   * Array of human-readable validation error messages if validation failed.
   */
  errors: string[];
}
