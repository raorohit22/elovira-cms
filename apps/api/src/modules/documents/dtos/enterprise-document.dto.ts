import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import type {
  CsvExportOptions,
  DocumentActivityLogDto,
  DocumentEngineSettingsDto,
  ExcelExportOptions,
  ExportColumnSpec,
  HeaderLayoutStyle,
  FooterLayoutStyle,
  FooterPlacementMode,
  HeaderPlacementMode,
  PaperConfig,
  PaperOrientation,
  PaperPresetCategory,
  PaperMarginsMm,
  RenderDocumentRequestDto,
  TemplateStatus,
  WatermarkMode,
} from '@elovira/contracts';

export class EnterpriseRenderRequestDto implements RenderDocumentRequestDto {
  @IsOptional() @IsString() documentType?: string;
  @IsOptional() @IsString() templateCode?: string;
  @IsOptional() @IsString() entityId?: string;
  @IsOptional() @IsObject() context?: Record<string, unknown>;
  @IsOptional() @IsObject() paperConfig?: Partial<PaperConfig>;
  @IsOptional() @IsString() localeCode?: string;
  @IsOptional() @IsIn(['every_page', 'first_page']) headerPlacement?: HeaderPlacementMode;
  @IsOptional() @IsIn(['every_page', 'last_page']) footerPlacement?: FooterPlacementMode;
  @IsOptional() @IsIn(['none', 'text', 'clinic_logo', 'image']) watermarkMode?: WatermarkMode;
  @IsOptional() @IsString() watermarkText?: string;
  @IsOptional() @IsString() watermarkImageDataUrl?: string;
  @IsOptional() watermarkOpacity?: number;
  @IsOptional() copies?: number;
  @IsOptional() @IsString() pageRange?: string;
  @IsOptional() @IsBoolean() showHeaderFooter?: boolean;
  @IsOptional() @IsBoolean() showBackgroundGraphics?: boolean;
  @IsOptional() @IsBoolean() monochrome?: boolean;
  @IsOptional() scale?: number;
}

export class ValidateTemplateDto {
  @IsString() @IsNotEmpty() content!: string;
  @IsOptional() @IsString() documentType?: string;
}

export class UpdateTemplateStatusDto {
  @IsIn(['draft', 'active', 'archived']) status!: TemplateStatus;
}

export class DuplicateTemplateDto {
  @IsOptional() @IsString() name?: string;
}

export class RecordPrintLogDto {
  @IsString() @IsNotEmpty() documentType!: string;
  @IsOptional() @IsString() templateCode?: string;
  @IsOptional() @IsString() targetEntityId?: string;
  @IsOptional() @IsString() paperPreset?: string;
  @IsOptional() copies?: number;
  @IsOptional() @IsString() format?: DocumentActivityLogDto['format'];
}

export class UpsertPaperPresetDto {
  @IsOptional() @IsString() id?: string;
  @IsString() @IsNotEmpty() code!: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsIn(['standard', 'thermal', 'label', 'card', 'custom']) category!: PaperPresetCategory;
  widthMm!: number;
  heightMm!: number;
  @IsIn(['portrait', 'landscape']) orientation!: PaperOrientation;
  @IsObject() marginsMm!: PaperMarginsMm;
  @IsOptional() @IsBoolean() isThermal?: boolean;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsString() description?: string;
}

export class UpsertDocumentBrandingDto {
  // Read-only metadata fields tolerated so round-tripped GET /documents/branding payloads pass forbidNonWhitelisted;
  // DocumentBrandingService always scopes writes by authenticated @CurrentTenant() context.
  @IsOptional() @IsString() id?: string;
  @IsOptional() @IsString() tenantId?: string;
  @IsOptional() @IsString() updatedAt?: string;

  @IsOptional() @IsString() branchId?: string;
  @IsOptional() @IsString() clinicName?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) addressLines?: string[];
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() website?: string;
  @IsOptional() @IsString() registrationNumber?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsString() logoFileId?: string;
  @IsOptional() @IsString() logoDataUrl?: string;
  @IsOptional() @IsString() primaryColor?: string;
  @IsOptional() @IsString() accentColor?: string;
  @IsOptional() @IsIn(['split', 'centered', 'compact', 'minimal']) headerLayout?: HeaderLayoutStyle;
  @IsOptional() @IsIn(['standard', 'detailed', 'minimal']) footerLayout?: FooterLayoutStyle;
  @IsOptional() @IsString() footerLegalText?: string;
  @IsOptional() @IsString() signatureLabel?: string;
  @IsOptional() @IsString() signatureDataUrl?: string;
  @IsOptional() @IsString() stampDataUrl?: string;
  @IsOptional() @IsBoolean() showQrCode?: boolean;
  @IsOptional() @IsBoolean() showWatermarkOnDraft?: boolean;
  @IsOptional() @IsIn(['none', 'text', 'clinic_logo', 'image']) watermarkMode?: WatermarkMode;
  @IsOptional() @IsString() watermarkText?: string;
  @IsOptional() @IsString() watermarkImageDataUrl?: string;
  @IsOptional() @IsNumber() @Min(0.02) @Max(0.8) watermarkOpacity?: number;
}

export class UpdateDocumentEngineSettingsDto implements Partial<DocumentEngineSettingsDto> {
  @IsOptional() @IsString() defaultPaperPreset?: string;
  @IsOptional() @IsIn(['portrait', 'landscape']) defaultOrientation?: PaperOrientation;
  @IsOptional() @IsIn(['mm', 'cm', 'in']) defaultDisplayUnit?: 'mm' | 'cm' | 'in';
  @IsOptional() @IsBoolean() printBackgroundGraphics?: boolean;
  @IsOptional() @IsBoolean() showHeaderFooterByDefault?: boolean;
  @IsOptional() @IsIn(['every_page', 'first_page']) defaultHeaderPlacement?: HeaderPlacementMode;
  @IsOptional() @IsIn(['every_page', 'last_page']) defaultFooterPlacement?: FooterPlacementMode;
  @IsOptional() defaultPdfScale?: number;
  @IsOptional() @IsIn(['auto', 'playwright', 'pdfkit']) pdfEnginePreference?: 'auto' | 'playwright' | 'pdfkit';
  @IsOptional() @IsBoolean() embedFontsInPdf?: boolean;
  @IsOptional() @IsBoolean() includePageNumbers?: boolean;
  @IsOptional() @IsIn([',', ';', '\t', '|']) csvDefaultDelimiter?: ',' | ';' | '\t' | '|';
  @IsOptional() @IsBoolean() csvIncludeBom?: boolean;
  @IsOptional() @IsString() csvDateFormat?: string;
  @IsOptional() @IsBoolean() xlsxFreezeHeaderRow?: boolean;
  @IsOptional() @IsBoolean() xlsxIncludeAutoFilter?: boolean;
  @IsOptional() @IsBoolean() xlsxIncludeSummaryRow?: boolean;
  @IsOptional() artifactRetentionHours?: number;
  @IsOptional() asyncExportRowThreshold?: number;
}

export class GenerateExportDto {
  @IsString() @IsNotEmpty() documentType!: string;
  @IsIn(['pdf', 'xlsx', 'csv']) format!: 'pdf' | 'xlsx' | 'csv';
  @IsOptional() @IsString() templateCode?: string;
  @IsOptional() @IsObject() paperConfig?: Partial<PaperConfig>;
  @IsOptional() @IsArray() columns?: ExportColumnSpec[];
  @IsOptional() @IsArray() rows?: Array<Record<string, unknown>>;
  @IsOptional() @IsObject() filters?: Record<string, unknown>;
  @IsOptional() @IsObject() dateRange?: { from?: string; to?: string };
  @IsOptional() @IsObject() csvOptions?: CsvExportOptions;
  @IsOptional() @IsObject() excelOptions?: ExcelExportOptions;
  @IsOptional() @IsIn(['auto', 'sync', 'async']) asyncMode?: 'auto' | 'sync' | 'async';
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() entityType?: string;
}

export class SaveExportPresetDto {
  @IsOptional() @IsString() id?: string;
  @IsString() @IsNotEmpty() documentType!: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsIn(['pdf', 'xlsx', 'csv']) format!: 'pdf' | 'xlsx' | 'csv';
  @IsArray() columns!: ExportColumnSpec[];
  @IsOptional() @IsObject() filters?: Record<string, unknown>;
  @IsOptional() @IsObject() csvOptions?: CsvExportOptions;
  @IsOptional() @IsObject() excelOptions?: ExcelExportOptions;
  @IsOptional() @IsObject() paperConfig?: Partial<PaperConfig>;
  @IsOptional() @IsBoolean() isShared?: boolean;
}
