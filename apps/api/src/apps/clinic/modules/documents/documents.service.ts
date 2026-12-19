/**
 * @fileoverview Clinic Documents & Attachments Service (Module 21)
 * @module apps/clinic/modules/documents/documents.service
 * @description
 * Coordinates encrypted clinical attachment storage (lab scans, referral letters, consent PDFs)
 * via platform FileStorageService and enforces strict patient-record ownership (IDOR prevention).
 */

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { AuthenticatedUser } from '../../../../common/types/auth.types';
import { AuditService } from '../../../../modules/audit/audit.service';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { recordDocumentAudit } from '../../../../modules/documents/services/document-audit.helper';
import { RenderedDocumentResult } from '../../../../modules/documents/documents.types';
import { FileStorageService } from '../../../../modules/files/file-storage.service';
import { DocumentRecord } from '../../clinic.types';
import { UploadDocumentDto } from '../../dtos/clinic.dtos';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { PatientPortalRepository } from '../../repositories/patient-portal.repository';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly fileStorage?: FileStorageService,
    @Optional() private readonly coreDocuments?: CoreDocumentsService,
    @Optional() private readonly portalRepository?: PatientPortalRepository,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  private isStaffClinicalReader(user?: AuthenticatedUser): boolean {
    if (!user) return true;
    return Boolean(
      user.isSuperAdmin ||
        user.permissions.includes('*') ||
        user.permissions.includes('clinic:*') ||
        user.permissions.includes('clinic:patients:*') ||
        user.permissions.includes('clinic:patients:read'),
    );
  }

  /** Prevents patient-portal callers from accessing documents owned by another patient. */
  async assertPatientDocumentAccess(
    tenantId: string,
    patientId: string,
    user?: AuthenticatedUser,
  ): Promise<void> {
    if (this.isStaffClinicalReader(user)) {
      return;
    }

    const ownPatientId = user?.id
      ? await this.portalRepository?.getPatientIdByUserId(tenantId, user.id)
      : null;

    if (!ownPatientId || ownPatientId !== patientId) {
      throw new ForbiddenException(
        'Access denied: patients may only view or download their own clinical documents',
      );
    }
  }

  /** Uploads and encrypts a binary clinical attachment via FileStorageService. */
  async uploadDocument(
    tenantId: string,
    patientId: string,
    dto: UploadDocumentDto,
    fileBuffer?: Buffer,
    uploadedBy = 'system_user',
  ): Promise<DocumentRecord> {
    if (!fileBuffer && !dto.filePath) {
      throw new BadRequestException('A binary file upload is required for clinical documents');
    }

    let filePath = dto.filePath || '';
    let fileSizeBytes = dto.fileSizeBytes || 0;

    if (this.fileStorage && fileBuffer) {
      this.logger.log(
        `[DocumentsService] Encrypting and storing clinical attachment for patient ${patientId}`,
      );
      const stored = await this.fileStorage.storeFile(dto.documentName, dto.mimeType, fileBuffer, true);
      filePath = stored.id;
      fileSizeBytes = stored.sizeBytes;
    }

    const id = `doc_${crypto.randomBytes(8).toString('hex')}`;
    const record: DocumentRecord = {
      id,
      tenantId,
      patientId,
      encounterId: dto.encounterId,
      documentName: dto.documentName.trim(),
      documentCategory: dto.documentCategory || 'CLINICAL_NOTE',
      filePath,
      fileSizeBytes,
      mimeType: dto.mimeType,
      uploadedBy,
      createdAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createDocument(record);
    } else if (this.memory) {
      this.memory.documents.set(id, record);
    }

    await recordDocumentAudit(this.auditService, {
      tenantId,
      actorId: uploadedBy,
      action: 'DOCUMENT_ATTACHMENT_UPLOADED',
      documentType: 'clinical_attachment',
      resourceId: id,
      format: dto.mimeType,
    });

    this.logger.log(
      `[DocumentsService] Registered clinical document ${record.documentName} (ID: ${id}) for patient ${patientId}`,
    );
    return record;
  }

  /** Lists all clinical documents attached to an authorized patient's medical record. */
  async listDocuments(
    tenantId: string,
    patientId: string,
    user?: AuthenticatedUser,
  ): Promise<DocumentRecord[]> {
    await this.assertPatientDocumentAccess(tenantId, patientId, user);
    if (this.repository) {
      return this.repository.listDocumentsForPatient(tenantId, patientId);
    }
    if (this.memory) {
      return Array.from(this.memory.documents.values()).filter(
        (d) => d.tenantId === tenantId && d.patientId === patientId,
      );
    }
    return [];
  }

  /** Lists recent clinical documents across the tenant (staff) or strictly for the caller's own patient record. */
  async listRecentDocuments(
    tenantId: string,
    user?: AuthenticatedUser,
  ): Promise<Array<DocumentRecord & { patientName?: string; patientMrn?: string }>> {
    if (!this.isStaffClinicalReader(user)) {
      const ownPatientId = user?.patientId || (user?.id
        ? await this.portalRepository?.getPatientIdByUserId(tenantId, user.id)
        : null);
      if (!ownPatientId) {
        throw new ForbiddenException('Access denied: no linked patient record found');
      }
      if (this.repository) {
        return this.repository.listDocumentsForPatient(tenantId, ownPatientId);
      }
      return [];
    }
    if (this.repository) {
      return this.repository.listRecentDocuments(tenantId, 50);
    }
    return [];
  }

  /** Streams decrypted binary content for a clinical document after tenant & patient checks. */
  async downloadDocumentContent(
    tenantId: string,
    docId: string,
    user?: AuthenticatedUser,
    expectedPatientId?: string,
  ): Promise<{ document: DocumentRecord; buffer: Buffer; mimeType: string; filename: string }> {
    const doc = this.repository
      ? await this.repository.findDocumentById(tenantId, docId)
      : this.memory?.documents.get(docId) || null;

    if (!doc || doc.tenantId !== tenantId) {
      throw new NotFoundException(`Clinical document '${docId}' not found`);
    }
    if (expectedPatientId && doc.patientId !== expectedPatientId) {
      throw new NotFoundException(`Document '${docId}' does not belong to patient '${expectedPatientId}'`);
    }

    await this.assertPatientDocumentAccess(tenantId, doc.patientId, user);

    if (!this.fileStorage || !doc.filePath.startsWith('file_')) {
      throw new NotFoundException(
        `Binary storage object is unavailable for document '${doc.documentName}'`,
      );
    }

    const { metadata, buffer } = await this.fileStorage.downloadFileContent(doc.filePath, user);
    await recordDocumentAudit(this.auditService, {
      tenantId,
      actorId: user?.id || 'system',
      action: 'DOCUMENT_ATTACHMENT_DOWNLOADED',
      documentType: 'clinical_attachment',
      resourceId: docId,
      format: metadata.mimeType || doc.mimeType,
    });
    return {
      document: doc,
      buffer,
      mimeType: metadata.mimeType || doc.mimeType,
      filename: doc.documentName || metadata.originalName,
    };
  }

  async ensureClinicalTemplates(tenantId: string): Promise<void> {
    if (!this.coreDocuments) return;
    const templates = [
      {
        code: 'CLINICAL_RX',
        name: 'Official Clinical Prescription Slip',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1><p>Medical Prescription Slip</p></div>',
        content: '<div class="body"><p><strong>Patient:</strong> {{patientName}} (MRN: {{mrn}})</p><p><strong>Prescription:</strong> {{prescriptionNumber}}</p><hr/><ul>{{#each items}}<li><strong>{{medicationName}}</strong> - {{dosage}} ({{frequency}}) for {{durationDays}} days [Qty: {{quantity}}]</li>{{/each}}</ul></div>',
        footerTemplate: '<div class="footer"><p>Licensed Practitioner Signature: __________________</p></div>',
      },
      {
        code: 'CLINICAL_LAB_REPORT',
        name: 'Diagnostic Laboratory Report',
        headerTemplate: '<div class="header"><h1>{{clinicName}} Diagnostics</h1><p>Certified Lab Report</p></div>',
        content: '<div class="body"><p><strong>Order:</strong> {{orderNumber}} | <strong>Patient:</strong> {{patientName}}</p><p><strong>Test:</strong> {{testName}}</p><p><strong>Value:</strong> {{resultValue}} ({{resultInterpretation}})</p></div>',
        footerTemplate: '<div class="footer"><p>Certified by: {{verifiedBy}}</p></div>',
      },
      {
        code: 'CLINICAL_INVOICE',
        name: 'Itemized Patient Invoice & Receipt',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1><p>Patient Billing Invoice</p></div>',
        content: '<div class="body"><p><strong>Invoice #:</strong> {{invoiceNumber}}</p><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>{{#each items}}<tr><td>{{description}}</td><td>{{quantity}}</td><td>${{unitPrice}}</td></tr>{{/each}}</tbody></table><p><strong>Subtotal:</strong> ${{subtotal}} | <strong>Tax:</strong> ${{taxAmount}} | <strong>Total:</strong> ${{totalAmount}}</p></div>',
        footerTemplate: '<div class="footer"><p>Thank you for choosing {{clinicName}}.</p></div>',
      },
    ];

    for (const tpl of templates) {
      try {
        await this.coreDocuments.createTemplate(tenantId, { ...tpl, format: 'html' });
      } catch {
        // Template code may already exist for tenant.
      }
    }
  }

  async renderClinicalDocument(
    tenantId: string,
    templateCode: string,
    context: Record<string, unknown>,
  ): Promise<RenderedDocumentResult> {
    if (!this.coreDocuments) {
      return { templateCode, content: JSON.stringify(context), format: 'text', renderedAt: new Date() };
    }
    await this.ensureClinicalTemplates(tenantId);
    return this.coreDocuments.renderDocument(tenantId, templateCode, context);
  }
}
