/**
 * @fileoverview Shared Document Generation, Print & Export Engine Contracts
 * @module @elovira/contracts/documents
 */

export type PaperOrientation = 'portrait' | 'landscape';
export type MeasurementUnit = 'mm' | 'cm' | 'in';

export type StandardPaperCode =
  | 'A0'
  | 'A1'
  | 'A2'
  | 'A3'
  | 'A4'
  | 'A5'
  | 'A6'
  | 'LETTER'
  | 'LEGAL'
  | 'EXECUTIVE'
  | 'TABLOID'
  | 'THERMAL_58MM'
  | 'THERMAL_80MM'
  | 'LABEL_50X30MM'
  | 'LABEL_100X50MM'
  | 'ID_CARD_CR80'
  | 'APPOINTMENT_SLIP'
  | 'CUSTOM';

export type PaperPresetCategory = 'standard' | 'thermal' | 'label' | 'card' | 'custom';
export type DocumentCategory = 'patient' | 'clinical' | 'financial' | 'operational' | 'administrative' | 'management';
export type DocumentExportFormat = 'html' | 'pdf' | 'xlsx' | 'csv';
export type TemplateStatus = 'draft' | 'active' | 'archived';
export type HeaderLayoutStyle = 'split' | 'centered' | 'compact' | 'minimal';
export type FooterLayoutStyle = 'standard' | 'detailed' | 'minimal';
export type HeaderPlacementMode = 'every_page' | 'first_page';
export type FooterPlacementMode = 'every_page' | 'last_page';
export type WatermarkMode = 'none' | 'text' | 'clinic_logo' | 'image';
export type CsvDelimiter = ',' | ';' | '\t' | '|';

export interface PaperMarginsMm {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface PaperConfig {
  presetCode: StandardPaperCode | string;
  widthMm: number;
  heightMm: number;
  displayUnit: MeasurementUnit;
  orientation: PaperOrientation;
  marginsMm: PaperMarginsMm;
  isThermal?: boolean;
}

export interface PaperPresetDto {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  category: PaperPresetCategory;
  widthMm: number;
  heightMm: number;
  orientation: PaperOrientation;
  marginsMm: PaperMarginsMm;
  isThermal: boolean;
  isSystem: boolean;
  isActive: boolean;
  description?: string;
}

export interface DocumentPlaceholderSpec {
  key: string;
  label: string;
  category: 'clinic' | 'patient' | 'appointment' | 'clinical' | 'financial' | 'user' | 'document' | 'items';
  description: string;
  sampleValue: string;
  isRepeatableList?: boolean;
}

export interface DocumentTypeDefinitionDto {
  type: string;
  displayName: string;
  category: DocumentCategory;
  description: string;
  dataSource: string;
  supportedFormats: DocumentExportFormat[];
  defaultPaperPreset: StandardPaperCode | string;
  defaultTemplateCode: string;
  requiredPermissions: string[];
  exportPermissions: string[];
  placeholders: DocumentPlaceholderSpec[];
  version: string;
}

export interface DocumentTemplateSectionConfig {
  showClinicHeader: boolean;
  showClinicLogo: boolean;
  showClinicAddress: boolean;
  showPatientBlock: boolean;
  showAppointmentBlock: boolean;
  showFinancialSummary: boolean;
  showSignatureBlock: boolean;
  showStampArea: boolean;
  showQrCode: boolean;
  showPageNumbers: boolean;
  showFooter: boolean;
  repeatHeaderOnPages: boolean;
  repeatFooterOnPages: boolean;
}

export interface DocumentTemplateDto {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  documentType: string;
  category: DocumentCategory;
  format: 'html' | 'text' | 'markdown';
  version: number;
  status: TemplateStatus;
  isDefault: boolean;
  isSystem: boolean;
  description?: string;
  content: string;
  headerTemplate?: string;
  footerTemplate?: string;
  customCss?: string;
  paperPresetId?: string;
  paperConfig: PaperConfig;
  blocksSchema: Partial<DocumentTemplateSectionConfig>;
  watermarkText?: string;
  localeCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentTemplateVersionDto {
  id: string;
  templateId: string;
  version: number;
  name: string;
  format: 'html' | 'text' | 'markdown';
  content: string;
  headerTemplate?: string;
  footerTemplate?: string;
  customCss?: string;
  paperConfig: PaperConfig;
  watermarkText?: string;
  changeSummary?: string;
  createdBy?: string;
  createdAt: string;
}

export interface DocumentBrandingProfileDto {
  id: string;
  tenantId: string;
  branchId: string;
  clinicName: string;
  tagline: string;
  addressLines: string[];
  phone: string;
  email: string;
  website: string;
  registrationNumber: string;
  taxId: string;
  logoFileId?: string;
  logoDataUrl?: string;
  primaryColor: string;
  accentColor: string;
  headerLayout: HeaderLayoutStyle;
  footerLayout: FooterLayoutStyle;
  footerLegalText: string;
  signatureLabel: string;
  signatureDataUrl?: string;
  stampDataUrl?: string;
  showQrCode: boolean;
  showWatermarkOnDraft: boolean;
  watermarkMode?: WatermarkMode;
  watermarkText?: string;
  watermarkImageDataUrl?: string;
  watermarkOpacity?: number;
  updatedAt: string;
}

export interface DocumentEngineSettingsDto {
  defaultPaperPreset: StandardPaperCode | string;
  defaultOrientation: PaperOrientation;
  defaultDisplayUnit: MeasurementUnit;
  printBackgroundGraphics: boolean;
  showHeaderFooterByDefault: boolean;
  defaultHeaderPlacement?: HeaderPlacementMode;
  defaultFooterPlacement?: FooterPlacementMode;
  defaultPdfScale: number;
  pdfEnginePreference: 'auto' | 'playwright' | 'pdfkit';
  embedFontsInPdf: boolean;
  includePageNumbers: boolean;
  csvDefaultDelimiter: CsvDelimiter;
  csvIncludeBom: boolean;
  csvDateFormat: string;
  xlsxFreezeHeaderRow: boolean;
  xlsxIncludeAutoFilter: boolean;
  xlsxIncludeSummaryRow: boolean;
  artifactRetentionHours: number;
  asyncExportRowThreshold: number;
}

export interface ExportColumnSpec {
  key: string;
  header: string;
  type?: 'text' | 'number' | 'currency' | 'date' | 'datetime' | 'boolean';
  width?: number;
  aggregate?: 'sum' | 'avg' | 'count' | 'none';
  sensitiveField?: string;
}

export interface CsvExportOptions {
  delimiter?: CsvDelimiter;
  includeBom?: boolean;
  dateFormat?: string;
  numberDecimals?: number;
}

export interface ExcelExportOptions {
  worksheetName?: string;
  additionalSheets?: boolean;
  freezeHeader?: boolean;
  autoFilter?: boolean;
  includeSummaryRow?: boolean;
  includeTotalsFormula?: boolean;
  currencyCode?: string;
  dateFormat?: string;
}

export interface ExportRequestDto {
  documentType: string;
  format: 'pdf' | 'xlsx' | 'csv';
  templateCode?: string;
  paperConfig?: Partial<PaperConfig>;
  columns?: ExportColumnSpec[];
  filters?: Record<string, unknown>;
  dateRange?: { from?: string; to?: string };
  csvOptions?: CsvExportOptions;
  excelOptions?: ExcelExportOptions;
  asyncMode?: 'auto' | 'sync' | 'async';
  title?: string;
}

export interface ExportPresetDto {
  id: string;
  tenantId: string;
  userId: string;
  documentType: string;
  name: string;
  format: 'pdf' | 'xlsx' | 'csv';
  columns: ExportColumnSpec[];
  filters: Record<string, unknown>;
  csvOptions: CsvExportOptions;
  excelOptions: ExcelExportOptions;
  paperConfig: Partial<PaperConfig>;
  isShared: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentActivityLogDto {
  id: string;
  tenantId: string;
  actorId: string;
  actorName?: string;
  branchId?: string;
  documentType: string;
  documentTypeName?: string;
  templateCode?: string;
  templateVersion?: number;
  action: 'render' | 'preview' | 'print' | 'pdf' | 'export_xlsx' | 'export_csv' | 'template_change' | 'settings_change';
  format: DocumentExportFormat | 'json';
  targetEntityType?: string;
  targetEntityId?: string;
  rowCount: number;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'expired';
  fileId?: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes: number;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
  expiresAt?: string;
  createdAt: string;
  completedAt?: string;
}

export interface RenderDocumentRequestDto {
  documentType?: string;
  templateCode?: string;
  entityId?: string;
  context?: Record<string, unknown>;
  paperConfig?: Partial<PaperConfig>;
  localeCode?: string;
  headerPlacement?: HeaderPlacementMode;
  footerPlacement?: FooterPlacementMode;
  watermarkMode?: WatermarkMode;
  watermarkText?: string;
  watermarkImageDataUrl?: string;
  watermarkOpacity?: number;
  copies?: number;
  pageRange?: string;
  showHeaderFooter?: boolean;
  showBackgroundGraphics?: boolean;
  monochrome?: boolean;
  scale?: number;
}

export interface RenderedDocumentPreviewDto {
  documentType: string;
  templateCode: string;
  templateVersion: number;
  format: 'html' | 'text' | 'markdown';
  html: string;
  rawContent: string;
  paperConfig: PaperConfig;
  localeCode: string;
  isRtl: boolean;
  title: string;
  renderedAt: string;
  warnings: string[];
}
