/**
 * @fileoverview Data Transfer Object for Unit of Measure Conversion
 * @module modules/primitives/dtos/convert-uom.dto
 */

import { IsString, IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConvertUomDto {
  @ApiProperty({ example: 50, description: 'Magnitude of source measurement' })
  @IsNumber()
  value: number;

  @ApiProperty({ example: 'kg', description: 'Source unit code (e.g., kg, lb, m, km, hr)' })
  @IsString()
  @IsNotEmpty()
  fromUom: string;

  @ApiProperty({ example: 'lb', description: 'Destination unit code' })
  @IsString()
  @IsNotEmpty()
  toUom: string;
}
