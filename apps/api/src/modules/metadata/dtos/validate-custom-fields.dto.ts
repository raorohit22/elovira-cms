/**
 * @fileoverview Data Transfer Object for Validating Custom Fields Payload
 * @module modules/metadata/dtos/validate-custom-fields.dto
 */

import { IsString, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Payload submitted to test and validate custom field data against registered entity schema.
 */
export class ValidateCustomFieldsDto {
  @ApiProperty({
    description: 'Target entity type against which validation rules should be loaded',
    example: 'User',
  })
  @IsString()
  @IsNotEmpty()
  entityType: string;

  @ApiProperty({
    description: 'Key-value map containing the dynamic custom field inputs to validate',
    example: {
      employeeBadgeId: 'EMP-98214',
      region: 'EMEA',
    },
  })
  @IsObject()
  data: Record<string, unknown>;
}
