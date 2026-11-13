/**
 * @fileoverview Data Transfer Object for Tenant Creation
 * @module modules/tenancy/dtos/create-tenant.dto
 */

import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Payload required to provision a new tenant organization partition.
 */
export class CreateTenantDto {
  @ApiProperty({ example: 'Acme Corporation', description: 'Legal or display name of the tenant' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'acme-corp',
    description: 'Unique URL slug containing lowercase alphanumeric characters and dashes',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug can only contain lowercase alphanumeric characters and dashes',
  })
  slug: string;

  @ApiProperty({ example: 'enterprise', required: false, description: 'Subscription tier' })
  @IsString()
  @IsOptional()
  plan?: string;
}
