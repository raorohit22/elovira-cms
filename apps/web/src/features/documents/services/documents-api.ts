/**
 * @fileoverview Centralized Frontend API Service for Document, Print & Export Engine
 * @module features/documents/services/documents-api
 */

import type {
  CsvDelimiter,
  DocumentActivityLogDto,
  DocumentBrandingProfileDto,
  DocumentEngineSettingsDto,
  DocumentTemplateDto,
  DocumentTemplateVersionDto,
  DocumentTypeDefinitionDto,
  ExportColumnSpec,
  ExportPresetDto,
  ExportRequestDto,
  PaperConfig,
  PaperPresetDto,
  RenderDocumentRequestDto,
  RenderedDocumentPreviewDto,
  TemplateStatus,
} from '@elovira/contracts';
import {
  apiClient,
  downloadProtectedFile,
  extractFilenameFromDisposition,
  triggerBlobDownload,
} from '@/lib/api-client';

export interface ValidateTemplateResponse {
  valid: boolean;
  placeholders: string[];
  errors: string[];
  warnings: string[];
}

export interface UpsertTemplatePayload {
  code: string;
  name: string;
  documentType?: string;
  category?: DocumentTemplateDto['category'];
  format: 'html' | 'text' | 'markdown';
  content: string;
  headerTemplate?: string;
  footerTemplate?: string;
  customCss?: string;
  paperPresetId?: string;
  paperConfig?: Partial<PaperConfig>;
  blocksSchema?: Record<string, unknown>;
  watermarkText?: string;
  localeCode?: string;
  description?: string;
  status?: TemplateStatus;
  isDefault?: boolean;
  changeSummary?: string;
}

export interface GenerateExportPayload extends ExportRequestDto {
  columns?: ExportColumnSpec[];
  rows?: Array<Record<string, unknown>>;
  entityType?: string;
}

export const documentsApi = {
  listDocumentTypes: () => apiClient.get<DocumentTypeDefinitionDto[]>('/documents/registry'),

  getDocumentType: (type: string) =>
    apiClient.get<DocumentTypeDefinitionDto>(`/documents/registry/${encodeURIComponent(type)}`),

  listTemplates: (params?: { documentType?: string; status?: TemplateStatus | 'all' }) => {
    const qs = new URLSearchParams();
    if (params?.documentType) qs.set('documentType', params.documentType);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiClient.get<DocumentTemplateDto[]>(`/documents/templates${suffix}`);
  },

  getTemplate: (code: string) =>
    apiClient.get<DocumentTemplateDto>(`/documents/templates/${encodeURIComponent(code)}`),

  createTemplate: (payload: UpsertTemplatePayload) =>
    apiClient.post<DocumentTemplateDto>('/documents/templates', payload),

  updateTemplate: (id: string, payload: UpsertTemplatePayload) =>
    apiClient.patch<DocumentTemplateDto>(`/documents/templates/${encodeURIComponent(id)}`, payload),

  duplicateTemplate: (id: string, name?: string) =>
    apiClient.post<DocumentTemplateDto>(`/documents/templates/${encodeURIComponent(id)}/duplicate`, { name }),

  updateTemplateStatus: (id: string, status: TemplateStatus) =>
    apiClient.post<DocumentTemplateDto>(`/documents/templates/${encodeURIComponent(id)}/status`, { status }),

  setDefaultTemplate: (id: string) =>
    apiClient.post<DocumentTemplateDto>(`/documents/templates/${encodeURIComponent(id)}/default`, {}),

  listTemplateVersions: (id: string) =>
    apiClient.get<DocumentTemplateVersionDto[]>(`/documents/templates/${encodeURIComponent(id)}/versions`),

  rollbackTemplateVersion: (id: string, version: number) =>
    apiClient.post<DocumentTemplateDto>(`/documents/templates/${encodeURIComponent(id)}/rollback/${version}`, {}),

  validateTemplate: (content: string, documentType?: string) =>
    apiClient.post<ValidateTemplateResponse>('/documents/templates/validate', { content, documentType }),

  renderPreview: (payload: RenderDocumentRequestDto) =>
    apiClient.post<RenderedDocumentPreviewDto>('/documents/preview', payload),

  downloadPdfFromRequest: (payload: RenderDocumentRequestDto, fallbackFilename = 'document.pdf') =>
    downloadProtectedFile('/documents/pdf', fallbackFilename, { method: 'POST', body: payload }),

  logPrintExecution: (payload: {
    documentType: string;
    templateCode?: string;
    targetEntityId?: string;
    paperPreset?: string;
    copies?: number;
  }) => apiClient.post<DocumentActivityLogDto>('/documents/print-log', payload),

  listPaperSizes: () => apiClient.get<PaperPresetDto[]>('/documents/paper-sizes'),

  savePaperSize: (payload: Omit<PaperPresetDto, 'id' | 'tenantId' | 'isSystem'> & { id?: string }) =>
    apiClient.post<PaperPresetDto>('/documents/paper-sizes', payload),

  deletePaperSize: (id: string) =>
    apiClient.delete<{ deleted: boolean }>(`/documents/paper-sizes/${encodeURIComponent(id)}`),

  getBranding: (branchId?: string) =>
    apiClient.get<DocumentBrandingProfileDto>(
      branchId ? `/documents/branding?branchId=${encodeURIComponent(branchId)}` : '/documents/branding',
    ),

  updateBranding: (payload: Partial<DocumentBrandingProfileDto>) =>
    apiClient.put<DocumentBrandingProfileDto>('/documents/branding', payload),

  getEngineSettings: () => apiClient.get<DocumentEngineSettingsDto>('/documents/settings'),

  updateEngineSettings: (payload: Partial<DocumentEngineSettingsDto>) =>
    apiClient.put<DocumentEngineSettingsDto>('/documents/settings', payload),

  generateOrQueueExport: async (
    payload: GenerateExportPayload,
    fallbackFilename: string,
  ): Promise<{ asyncJob?: DocumentActivityLogDto }> => {
    const response = await apiClient.postRaw('/documents/exports/generate', payload);
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('application/json')) {
      const json = (await response.json()) as { data?: { job?: DocumentActivityLogDto }; job?: DocumentActivityLogDto };
      return { asyncJob: json.data?.job ?? json.job };
    }
    const blob = await response.blob();
    const filename = extractFilenameFromDisposition(response.headers.get('content-disposition'), fallbackFilename);
    triggerBlobDownload(blob, filename);
    return {};
  },

  listExportPresets: (documentType?: string) =>
    apiClient.get<ExportPresetDto[]>(
      documentType ? `/documents/exports/presets?documentType=${encodeURIComponent(documentType)}` : '/documents/exports/presets',
    ),

  saveExportPreset: (payload: {
    id?: string;
    documentType: string;
    name: string;
    format: 'pdf' | 'xlsx' | 'csv';
    columns: ExportColumnSpec[];
    csvOptions?: { delimiter?: CsvDelimiter; includeBom?: boolean };
    excelOptions?: { freezeHeader?: boolean; autoFilter?: boolean; includeSummaryRow?: boolean };
    isShared?: boolean;
  }) => apiClient.post<ExportPresetDto>('/documents/exports/presets', payload),

  deleteExportPreset: (id: string) =>
    apiClient.delete<{ deleted: boolean }>(`/documents/exports/presets/${encodeURIComponent(id)}`),

  listHistory: (limit = 50) =>
    apiClient.get<DocumentActivityLogDto[]>(`/documents/exports/history?limit=${limit}`),

  getJobStatus: (jobId: string) =>
    apiClient.get<DocumentActivityLogDto>(`/documents/exports/jobs/${encodeURIComponent(jobId)}`),

  downloadJobArtifact: (jobId: string, fallbackFilename = 'export.bin') =>
    downloadProtectedFile(`/documents/exports/jobs/${encodeURIComponent(jobId)}/download`, fallbackFilename),

  cleanupExpiredArtifacts: () => apiClient.post<{ expiredCount: number }>('/documents/exports/cleanup', {}),
};
