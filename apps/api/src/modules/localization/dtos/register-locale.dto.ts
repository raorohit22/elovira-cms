import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterLocaleDto {
  @ApiProperty({ description: 'IETF BCP 47 language tag', example: 'en-US' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Human readable display name', example: 'English (United States)' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ description: 'Right-to-Left text direction flag', example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isRtl?: boolean;

  @ApiProperty({ description: 'Default currency code associated with locale', example: 'USD' })
  @IsString()
  @IsNotEmpty()
  currencyCode!: string;

  @ApiPropertyOptional({ description: 'Date format string', example: 'YYYY-MM-DD', default: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiPropertyOptional({ description: 'Number grouping and decimal separators', example: { decimalSeparator: '.', groupSeparator: ',' } })
  @IsOptional()
  @IsObject()
  numberFormat?: {
    decimalSeparator: string;
    groupSeparator: string;
  };

  @ApiPropertyOptional({ description: 'Set as the tenant default locale', example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
