import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterCurrencyDto {
  @ApiProperty({ description: 'ISO 4217 Currency Code', example: 'EUR' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Full currency name', example: 'Euro' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Currency symbol', example: '€' })
  @IsString()
  @IsNotEmpty()
  symbol!: string;

  @ApiProperty({ description: 'Number of decimal places', example: 2, default: 2 })
  @IsNumber()
  @Min(0)
  decimalPlaces!: number;

  @ApiProperty({ description: 'Exchange rate multiplier relative to tenant base currency', example: 0.92 })
  @IsNumber()
  @Min(0.0000001)
  rateToBase!: number;

  @ApiPropertyOptional({ description: 'Set as default tenant currency', default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: 'Whether currency is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
