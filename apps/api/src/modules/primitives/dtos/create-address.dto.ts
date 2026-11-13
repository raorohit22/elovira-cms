/**
 * @fileoverview Data Transfer Object for Creating Standard Addresses
 * @module modules/primitives/dtos/create-address.dto
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  IsNumber,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ example: '100 Enterprise Boulevard', description: 'Primary street line' })
  @IsString()
  @IsNotEmpty()
  street1: string;

  @ApiPropertyOptional({ example: 'Suite 400', description: 'Secondary street or unit' })
  @IsString()
  @IsOptional()
  street2?: string;

  @ApiProperty({ example: 'San Francisco', description: 'City or municipality' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiPropertyOptional({ example: 'CA', description: 'State, province, or region' })
  @IsString()
  @IsOptional()
  stateOrProvince?: string;

  @ApiProperty({ example: '94105', description: 'Postal or ZIP code' })
  @IsString()
  @IsNotEmpty()
  postalCode: string;

  @ApiProperty({ example: 'US', description: 'Two-letter ISO 3166-1 alpha-2 country code' })
  @IsString()
  @Length(2, 2)
  countryCode: string;

  @ApiProperty({
    example: 'headquarters',
    enum: ['billing', 'shipping', 'headquarters', 'operational', 'other'],
  })
  @IsIn(['billing', 'shipping', 'headquarters', 'operational', 'other'])
  type: 'billing' | 'shipping' | 'headquarters' | 'operational' | 'other';

  @ApiPropertyOptional({ example: 37.7749, description: 'Latitude coordinate' })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({ example: -122.4194, description: 'Longitude coordinate' })
  @IsNumber()
  @IsOptional()
  longitude?: number;
}
