/**
 * @fileoverview Data Transfer Object for Registering Custom Entity Fields
 * @module modules/metadata/dtos/define-custom-field.dto
 */

import {
  IsString,
  IsNotEmpty,
  IsIn,
  IsBoolean,
  IsOptional,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomFieldType } from '../custom-fields.types';

/**
 * Payload defining a dynamic schema attribute for an entity type.
 */
export class DefineCustomFieldDto {
  @ApiProperty({
    description: 'Target entity type name (e.g. User, Organization, Lead, Ticket)',
    example: 'User',
  })
  @IsString()
  @IsNotEmpty()
  entityType: string;

  @ApiProperty({
    description: 'Technical key used in JSONB payload (must be camelCase or snake_case)',
    example: 'employeeBadgeId',
  })
  @IsString()
  @IsNotEmpty()
  fieldName: string;

  @ApiProperty({
    description: 'Human-friendly label for UI forms and administrative tables',
    example: 'Employee Badge ID',
  })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({
    description: 'Data type validation rule',
    enum: ['text', 'number', 'boolean', 'date', 'select', 'json'],
    example: 'text',
  })
  @IsIn(['text', 'number', 'boolean', 'date', 'select', 'json'])
  fieldType: CustomFieldType;

  @ApiProperty({
    description: 'Specifies whether this field must be present during entity creation',
    example: true,
  })
  @IsBoolean()
  isRequired: boolean;

  @ApiPropertyOptional({
    description: 'Allowed discrete options if fieldType is select',
    example: ['North America', 'EMEA', 'APAC'],
    type: [String],
  })
  @IsArray()
  @IsOptional()
  options?: string[];

  @ApiPropertyOptional({
    description: 'Regular expression pattern for string validation',
    example: '^[A-Z]{3}-\\d{5}$',
  })
  @IsString()
  @IsOptional()
  validationRegex?: string;

  @ApiPropertyOptional({
    description: 'Default value if omitted during document creation',
    example: 'General',
  })
  @IsOptional()
  defaultValue?: unknown;

  @ApiPropertyOptional({
    description: 'Field lifecycle status',
    enum: ['Active', 'Inactive'],
    example: 'Active',
  })
  @IsOptional()
  @IsIn(['Active', 'Inactive'])
  status?: string;
}
