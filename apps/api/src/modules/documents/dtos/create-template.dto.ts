import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentFormat } from '../documents.types';

export class CreateTemplateDto {
  @ApiProperty({ description: 'Unique uppercase template code', example: 'INVOICE_RECEIPT' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Template display name', example: 'Standard Customer Receipt' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Target output format', enum: ['html', 'text', 'markdown'], example: 'html' })
  @IsIn(['html', 'text', 'markdown'])
  format!: DocumentFormat;

  @ApiProperty({
    description: 'Document body template with {{variable}} placeholders',
    example: '<h1>Receipt #{{number}}</h1><p>Customer: {{customer}}</p>',
  })
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiPropertyOptional({ description: 'Optional branded header HTML' })
  @IsOptional()
  @IsString()
  headerTemplate?: string;

  @ApiPropertyOptional({ description: 'Optional footer legal / pagination HTML' })
  @IsOptional()
  @IsString()
  footerTemplate?: string;
}
