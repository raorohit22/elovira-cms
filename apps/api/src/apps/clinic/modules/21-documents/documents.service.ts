/**
 * @fileoverview Clinic Documents & Attachments Service (Module 21)
 * @module apps/clinic/modules/21-documents/documents.service
 * @description
 * Coordinates clinical attachment storage (lab scans, referral letters, consent PDFs)
 * by integrating directly with the platform core FileStorageService.
 *
 * @enterprise-standard Clean Architecture / File Storage Integration
 */

import { Injectable, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { FileStorageService } from '../../../../modules/files/file-storage.service';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { RenderedDocumentResult } from '../../../../modules/documents/documents.types';
import { DocumentRecord } from '../../clinic.types';
import { UploadDocumentDto } from '../../dtos/clinic.dtos';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly fileStorage?: FileStorageService,
    @Optional() private readonly coreDocuments?: CoreDocumentsService,
  ) {}

  /**
   * Uploads or registers a clinical attachment for a patient.
   * Leverages core platform FileStorageService for checksum validation and multi-tenant physical storage.
   */
  async uploadDocument(
    tenantId: string,
    patientId: string,
    dto: UploadDocumentDto,
    fileBuffer?: Buffer,
    uploadedBy: string = 'system_user',
  ): Promise<DocumentRecord> {
    let filePath = dto.filePath || `tenants/${tenantId}/files/simulated_${Date.now()}/${dto.documentName}`;
    let fileSizeBytes = dto.fileSizeBytes || 1024;

    // 1. Physical storage & integrity verification via core platform FileStorageService
    if (this.fileStorage && fileBuffer) {
      this.logger.log(`[DocumentsService] Storing clinical attachment via core FileStorageService for patient ${patientId}`);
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

    this.logger.log(`[DocumentsService] Registered clinical document ${record.documentName} (ID: ${id}) for patient ${patientId}`);
    return record;
  }

  /**
   * Lists all clinical documents attached to a patient's medical record.
   */
  async listDocuments(tenantId: string, patientId: string): Promise<DocumentRecord[]> {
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
  /**
   * Provision standard clinical document templates into the core template engine.
   */
  async ensureClinicalTemplates(tenantId: string): Promise<void> {
    if (!this.coreDocuments) return;
    try {
      await this.coreDocuments.createTemplate(tenantId, {
        code: 'CLINICAL_RX',
        name: 'Official Clinical Prescription Slip',
        format: 'html',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1><p>Medical Prescription Slip</p></div>',
        content: '<div class="body"><p><strong>Patient:</strong> {{patientName}} (MRN: {{mrn}})</p><p><strong>Prescription:</strong> {{prescriptionNumber}}</p><hr/><ul>{{#each items}}<li><strong>{{medicationName}}</strong> - {{dosage}} ({{frequency}}) for {{durationDays}} days [Qty: {{quantity}}]</li>{{/each}}</ul></div>',
        footerTemplate: '<div class="footer"><p>Licensed Practitioner Signature: __________________</p></div>',
      });
    } catch (_) {}

    try {
      await this.coreDocuments.createTemplate(tenantId, {
        code: 'CLINICAL_LAB_REPORT',
        name: 'Diagnostic Laboratory Report',
        format: 'html',
        headerTemplate: '<div class="header"><h1>{{clinicName}} Diagnostics</h1><p>Certified Lab Report</p></div>',
        content: '<div class="body"><p><strong>Order:</strong> {{orderNumber}} | <strong>Patient:</strong> {{patientName}}</p><p><strong>Test:</strong> {{testName}}</p><p><strong>Value:</strong> {{resultValue}} ({{resultInterpretation}})</p></div>',
        footerTemplate: '<div class="footer"><p>Certified by: {{verifiedBy}}</p></div>',
      });
    } catch (_) {}

    try {
      await this.coreDocuments.createTemplate(tenantId, {
        code: 'CLINICAL_INVOICE',
        name: 'Itemized Patient Invoice & Receipt',
        format: 'html',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1><p>Patient Billing Invoice</p></div>',
        content: '<div class="body"><p><strong>Invoice #:</strong> {{invoiceNumber}}</p><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>{{#each items}}<tr><td>{{description}}</td><td>{{quantity}}</td><td>${{unitPrice}}</td></tr>{{/each}}</tbody></table><p><strong>Subtotal:</strong> ${{subtotal}} | <strong>Tax:</strong> ${{taxAmount}} | <strong>Total:</strong> ${{totalAmount}}</p></div>',
        footerTemplate: '<div class="footer"><p>Thank you for choosing {{clinicName}}.</p></div>',
      });
    } catch (_) {}
  }

  /**
   * Renders a clinical document using the core document templating engine.
   */
  async renderClinicalDocument(
    tenantId: string,
    templateCode: string,
    context: Record<string, unknown>,
  ): Promise<RenderedDocumentResult> {
    if (!this.coreDocuments) {
      return {
        templateCode,
        content: JSON.stringify(context),
        format: 'text',
        renderedAt: new Date(),
      };
    }
    await this.ensureClinicalTemplates(tenantId);
    return this.coreDocuments.renderDocument(tenantId, templateCode, context);
  }

}
