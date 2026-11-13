import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNotEmpty, IsObject, IsString } from 'class-validator';

export class BulkImportDryRunDto {
  @ApiProperty({ example: 'Customer', description: 'Target entity type being imported' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({
    example: { 'Company Name': 'name', 'Work Email': 'email', 'Credit Limit': 'creditLimit' },
    description: 'Header to field mappings',
  })
  @IsObject()
  columnMapping!: Record<string, string>;

  @ApiProperty({
    example: [
      { 'Company Name': 'Acme Corp', 'Work Email': 'acme@corp.com', 'Credit Limit': 50000 },
      { 'Company Name': '', 'Work Email': 'invalid-email', 'Credit Limit': -100 },
    ],
    description: 'Raw rows parsed from CSV or XLSX',
  })
  @IsArray()
  rows!: Record<string, unknown>[];

  @ApiProperty({ example: true, description: 'If true, simulates execution without persisting changes' })
  @IsBoolean()
  dryRunOnly!: boolean;
}
