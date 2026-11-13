/**
 * @fileoverview Data Transfer Object for Currency Conversion
 * @module modules/primitives/dtos/convert-currency.dto
 */

import { IsString, IsNotEmpty, IsNumber, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConvertCurrencyDto {
  @ApiProperty({ example: 1250.75, description: 'Source monetary amount' })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'USD', description: 'Source currency ISO 4217 code' })
  @IsString()
  @Length(3, 3)
  fromCurrency: string;

  @ApiProperty({ example: 'EUR', description: 'Target currency ISO 4217 code' })
  @IsString()
  @Length(3, 3)
  toCurrency: string;
}
