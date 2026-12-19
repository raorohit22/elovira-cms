/**
 * @fileoverview PHI-Safe Document, Print & Export Audit Helper
 * @module modules/documents/services/document-audit.helper
 */

import { AuditService } from '../../audit/audit.service';

export interface DocumentAuditInput {
  tenantId: string;
  actorId: string;
  action:
    | 'DOCUMENT_RENDERED'
    | 'DOCUMENT_PDF_DOWNLOADED'
    | 'DOCUMENT_PRINTED'
    | 'DOCUMENT_EXPORTED_XLSX'
    | 'DOCUMENT_EXPORTED_CSV'
    | 'DOCUMENT_ATTACHMENT_UPLOADED'
    | 'DOCUMENT_ATTACHMENT_DOWNLOADED';
  documentType: string;
  resourceId?: string;
  format: string;
  templateCode?: string;
  rowCount?: number;
  paperPreset?: string;
}

export async function recordDocumentAudit(
  auditService: AuditService | undefined,
  input: DocumentAuditInput,
): Promise<void> {
  if (!auditService) return;
  await auditService.log({
    actorId: input.actorId,
    action: input.action,
    resource: 'documents',
    resourceId: input.resourceId || input.documentType,
    // Strictly PHI-safe operational telemetry (never log clinical content or raw patient fields)
    details: {
      documentType: input.documentType,
      format: input.format,
      templateCode: input.templateCode,
      rowCount: input.rowCount,
      paperPreset: input.paperPreset,
    },
    explicitTenantId: input.tenantId,
  });
}
