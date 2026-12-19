import { IsBoolean, IsIn, IsObject, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { DocumentCategory, PaperConfig, TemplateStatus } from '@elovira/contracts';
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

  @ApiPropertyOptional({ description: 'Document type identifier from registry', example: 'clinical_invoice' })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiPropertyOptional({ description: 'Document category' })
  @IsOptional()
  @IsIn(['patient', 'clinical', 'financial', 'operational', 'administrative', 'management'])
  category?: DocumentCategory;

  @ApiPropertyOptional({ description: 'Template description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Optional branded header HTML' })
  @IsOptional()
  @IsString()
  headerTemplate?: string;

  @ApiPropertyOptional({ description: 'Optional footer legal / pagination HTML' })
  @IsOptional()
  @IsString()
  footerTemplate?: string;

  @ApiPropertyOptional({ description: 'Optional scoped CSS rules' })
  @IsOptional()
  @IsString()
  customCss?: string;

  @ApiPropertyOptional({ description: 'Paper preset identifier' })
  @IsOptional()
  @IsString()
  paperPresetId?: string;

  @ApiPropertyOptional({ description: 'Paper size and margins configuration' })
  @IsOptional()
  @IsObject()
  paperConfig?: Partial<PaperConfig>;

  @ApiPropertyOptional({ description: 'Reusable section visibility schema' })
  @IsOptional()
  @IsObject()
  blocksSchema?: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Optional background watermark text' })
  @IsOptional()
  @IsString()
  watermarkText?: string;

  @ApiPropertyOptional({ description: 'Locale override code' })
  @IsOptional()
  @IsString()
  localeCode?: string;

  @ApiPropertyOptional({ description: 'Template lifecycle status', enum: ['draft', 'active', 'archived'] })
  @IsOptional()
  @IsIn(['draft', 'active', 'archived'])
  status?: TemplateStatus;

  @ApiPropertyOptional({ description: 'Whether this template is default for its documentType' })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: 'Version change summary note' })
  @IsOptional()
  @IsString()
  changeSummary?: string;
}
