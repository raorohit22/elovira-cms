/**
 * @fileoverview Centralized TanStack Query Hooks for Document Engine
 * @module features/documents/hooks/use-documents
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  DocumentBrandingProfileDto,
  DocumentEngineSettingsDto,
  PaperPresetDto,
  TemplateStatus,
} from '@elovira/contracts';
import { documentsApi, type UpsertTemplatePayload } from '../services/documents-api';

export const DOCUMENTS_QUERY_KEYS = {
  registry: ['documents', 'registry'] as const,
  templates: (documentType?: string, status?: string) => ['documents', 'templates', documentType ?? 'all', status ?? 'all'] as const,
  paperSizes: ['documents', 'paper-sizes'] as const,
  branding: ['documents', 'branding'] as const,
  settings: ['documents', 'settings'] as const,
  presets: (documentType?: string) => ['documents', 'export-presets', documentType ?? 'all'] as const,
  history: (limit: number) => ['documents', 'history', limit] as const,
};

export function useDocumentTypes() {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.registry,
    queryFn: () => documentsApi.listDocumentTypes(),
  });
}

export function useDocumentTemplates(documentType?: string, status: TemplateStatus | 'all' = 'all') {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.templates(documentType, status),
    queryFn: () => documentsApi.listTemplates({ documentType, status }),
  });
}

export function usePaperPresets() {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.paperSizes,
    queryFn: () => documentsApi.listPaperSizes(),
  });
}

export function useDocumentBranding() {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.branding,
    queryFn: () => documentsApi.getBranding(),
  });
}

export function useDocumentEngineSettings() {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.settings,
    queryFn: () => documentsApi.getEngineSettings(),
  });
}

export function useExportHistory(limit = 50) {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.history(limit),
    queryFn: () => documentsApi.listHistory(limit),
  });
}

export function useExportPresets(documentType?: string) {
  return useQuery({
    queryKey: DOCUMENTS_QUERY_KEYS.presets(documentType),
    queryFn: () => documentsApi.listExportPresets(documentType),
  });
}

export function useTemplateMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['documents', 'templates'] });

  const save = useMutation({
    mutationFn: (vars: { id?: string; payload: UpsertTemplatePayload }) =>
      vars.id ? documentsApi.updateTemplate(vars.id, vars.payload) : documentsApi.createTemplate(vars.payload),
    onSuccess: invalidate,
  });

  const duplicate = useMutation({
    mutationFn: (vars: { id: string; name?: string }) => documentsApi.duplicateTemplate(vars.id, vars.name),
    onSuccess: invalidate,
  });

  const setStatus = useMutation({
    mutationFn: (vars: { id: string; status: TemplateStatus }) => documentsApi.updateTemplateStatus(vars.id, vars.status),
    onSuccess: invalidate,
  });

  const setDefault = useMutation({
    mutationFn: (id: string) => documentsApi.setDefaultTemplate(id),
    onSuccess: invalidate,
  });

  const rollback = useMutation({
    mutationFn: (vars: { id: string; version: number }) => documentsApi.rollbackTemplateVersion(vars.id, vars.version),
    onSuccess: invalidate,
  });

  return { save, duplicate, setStatus, setDefault, rollback };
}

export function useDocumentConfigMutations() {
  const qc = useQueryClient();

  const savePaper = useMutation({
    mutationFn: (payload: Omit<PaperPresetDto, 'id' | 'tenantId' | 'isSystem'> & { id?: string }) =>
      documentsApi.savePaperSize(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEYS.paperSizes }),
  });

  const deletePaper = useMutation({
    mutationFn: (id: string) => documentsApi.deletePaperSize(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEYS.paperSizes }),
  });

  const saveBranding = useMutation({
    mutationFn: (payload: Partial<DocumentBrandingProfileDto>) => documentsApi.updateBranding(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEYS.branding }),
  });

  const saveSettings = useMutation({
    mutationFn: (payload: Partial<DocumentEngineSettingsDto>) => documentsApi.updateEngineSettings(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEYS.settings }),
  });

  return { savePaper, deletePaper, saveBranding, saveSettings };
}
