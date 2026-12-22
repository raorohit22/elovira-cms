/**
 * @fileoverview Export Presets, Async Job Queue Worker & Activity History Service
 * @module modules/documents/services/document-export-jobs.service
 * @description
 * Orchestrates Excel/CSV/PDF exports, saves reusable export presets, logs print/export
 * execution history, dispatches large datasets to JobQueueService ('reports' bucket),
 * stores generated artifacts encrypted in FileStorageService with configurable TTL,
 * and cleans up expired generated files automatically.
 */

import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  DocumentActivityLogDto,
  ExportColumnSpec,
  ExportPresetDto,
  ExportRequestDto,
} from '@elovira/contracts';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { hasAnyPermission } from '../../../common/utils/permission-matcher';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { FileStorageService } from '../../files/file-storage.service';
import { JobQueueService, QueuedJob } from '../../jobs/job-queue.service';
import { AuditService } from '../../audit/audit.service';
import { ExcelExporterService } from '../engine/excel-exporter.service';
import { CsvExporterService } from '../engine/csv-exporter.service';
import { applyFieldRedaction } from '../engine/field-redactor.helper';
import { PdfGeneratorService } from '../engine/pdf-generator.service';
import { PaperSizeService } from '../engine/paper-size.service';
import { DocumentTypeRegistryService } from '../registry/document-type-registry.service';
import { DocumentBrandingService } from './document-branding.service';
import { recordDocumentAudit } from './document-audit.helper';

export interface GeneratedExportPayload {
  mode: 'sync' | 'async';
  activityId: string;
  job?: DocumentActivityLogDto;
  buffer?: Buffer;
  mimeType?: string;
  filename?: string;
}

interface AsyncExportJobData {
  activityId: string;
  tenantId: string;
  actorId: string;
  userPermissions: string[];
  userRoles: string[];
  isSuperAdmin: boolean;
  request: ExportRequestDto;
  columns: ExportColumnSpec[];
  rows: Array<Record<string, unknown>>;
  retentionHours: number;
}

@Injectable()
export class DocumentExportJobsService implements OnModuleInit {
  private readonly logger = new Logger(DocumentExportJobsService.name);
  private readonly activityMemory = new Map<string, DocumentActivityLogDto>();
  private readonly presetMemory = new Map<string, ExportPresetDto>();

  constructor(
    private readonly excelExporter: ExcelExporterService,
    private readonly csvExporter: CsvExporterService,
    private readonly pdfGenerator: PdfGeneratorService,
    private readonly paperSizeService: PaperSizeService,
    private readonly registry: DocumentTypeRegistryService,
    private readonly brandingService: DocumentBrandingService,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly jobQueue?: JobQueueService,
    @Optional() private readonly fileStorage?: FileStorageService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  onModuleInit(): void {
    if (!this.jobQueue) return;
    this.jobQueue.registerWorker<AsyncExportJobData>('documents.generate_export', async (job) => {
      await this.processBackgroundExport(job);
    });
    this.jobQueue.registerWorker<{ tenantId: string }>('documents.cleanup_expired', async (job) => {
      await this.cleanupExpiredArtifacts(job.data.tenantId || job.tenantId);
    });
  }

  assertDocumentTypeAuthorized(user: AuthenticatedUser | undefined, documentType: string): void {
    if (!user) throw new ForbiddenException('Authentication required');
    if (user.isSuperAdmin || (user.permissions || []).includes('*')) return;
    const def = this.registry.getType(documentType);
    if (!hasAnyPermission(user.permissions || [], def.requiredPermissions)) {
      throw new ForbiddenException(`Missing domain permission to access '${documentType}'`);
    }
  }

  async executeExport(
    tenantId: string,
    user: AuthenticatedUser,
    request: ExportRequestDto,
    columns: ExportColumnSpec[],
    rows: Array<Record<string, unknown>>,
    entityTypeForRedaction?: string,
  ): Promise<GeneratedExportPayload> {
    this.assertDocumentTypeAuthorized(user, request.documentType);
    const settings = await this.brandingService.getEngineSettings(tenantId);

    const redacted = entityTypeForRedaction
      ? await applyFieldRedaction(
          this.dbService,
          tenantId,
          user.roles || [],
          user.isSuperAdmin,
          entityTypeForRedaction,
          columns,
          rows,
        )
      : { columns, rows, redactedFields: [] };

    const activeColumns =
      request.columns && request.columns.length > 0
        ? request.columns.filter((c) => redacted.columns.some((vc) => vc.key === c.key))
        : redacted.columns;

    const shouldQueue =
      Boolean(this.jobQueue) &&
      (request.asyncMode === 'async' ||
        (request.asyncMode !== 'sync' && redacted.rows.length >= settings.asyncExportRowThreshold));

    const activityId = `docact_${crypto.randomBytes(8).toString('hex')}`;
    const actionName: DocumentActivityLogDto['action'] =
      request.format === 'xlsx' ? 'export_xlsx' : request.format === 'csv' ? 'export_csv' : 'pdf';

    if (shouldQueue) {
      const queuedLog: DocumentActivityLogDto = {
        id: activityId,
        tenantId,
        actorId: user.id,
        documentType: request.documentType,
        templateCode: request.templateCode,
        action: actionName,
        format: request.format,
        rowCount: redacted.rows.length,
        status: 'queued',
        sizeBytes: 0,
        metadata: { redactedFields: redacted.redactedFields },
        createdAt: new Date().toISOString(),
      };
      await this.saveActivityLog(queuedLog);
      await this.jobQueue!.enqueue<AsyncExportJobData>(
        'documents.generate_export',
        {
          activityId,
          tenantId,
          actorId: user.id,
          userPermissions: user.permissions || [],
          userRoles: user.roles || [],
          isSuperAdmin: Boolean(user.isSuperAdmin),
          request,
          columns: activeColumns,
          rows: redacted.rows,
          retentionHours: settings.artifactRetentionHours,
        },
        { priority: 3 },
        'reports',
      );
      return { mode: 'async', activityId, job: queuedLog };
    }

    const { buffer, mimeType, filename } = await this.buildExportBinary(
      tenantId,
      request,
      activeColumns,
      redacted.rows,
    );

    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    const now = new Date().toISOString();
    await this.saveActivityLog({
      id: activityId,
      tenantId,
      actorId: user.id,
      documentType: request.documentType,
      templateCode: request.templateCode,
      action: actionName,
      format: request.format,
      rowCount: redacted.rows.length,
      status: 'completed',
      fileName: filename,
      mimeType,
      sizeBytes: buffer.length,
      metadata: { sha256, redactedFields: redacted.redactedFields },
      createdAt: now,
      completedAt: now,
    });

    await recordDocumentAudit(this.auditService, {
      tenantId,
      actorId: user.id,
      action:
        request.format === 'xlsx'
          ? 'DOCUMENT_EXPORTED_XLSX'
          : request.format === 'csv'
            ? 'DOCUMENT_EXPORTED_CSV'
            : 'DOCUMENT_PDF_DOWNLOADED',
      documentType: request.documentType,
      resourceId: activityId,
      format: request.format,
      rowCount: redacted.rows.length,
    });

    return { mode: 'sync', activityId, buffer, mimeType, filename };
  }

  private async processBackgroundExport(job: QueuedJob<AsyncExportJobData>): Promise<void> {
    const { activityId, tenantId, actorId, request, columns, rows, retentionHours } = job.data;
    const existing = await this.getActivityLog(tenantId, activityId).catch(() => null);
    if (existing) {
      await this.saveActivityLog({ ...existing, status: 'processing' });
    }

    try {
      const { buffer, mimeType, filename } = await this.buildExportBinary(tenantId, request, columns, rows);
      const expiresAt = new Date(Date.now() + retentionHours * 3600 * 1000).toISOString();
      let fileId: string | undefined;

      if (this.fileStorage) {
        const stored = await this.fileStorage.storeFile(filename, mimeType, buffer, true);
        fileId = stored.id;
      }

      const now = new Date().toISOString();
      await this.saveActivityLog({
        id: activityId,
        tenantId,
        actorId,
        documentType: request.documentType,
        templateCode: request.templateCode,
        action: request.format === 'xlsx' ? 'export_xlsx' : request.format === 'csv' ? 'export_csv' : 'pdf',
        format: request.format,
        rowCount: rows.length,
        status: 'completed',
        fileId,
        fileName: filename,
        mimeType,
        sizeBytes: buffer.length,
        expiresAt,
        createdAt: existing?.createdAt || now,
        completedAt: now,
      });

      await recordDocumentAudit(this.auditService, {
        tenantId,
        actorId,
        action: request.format === 'xlsx' ? 'DOCUMENT_EXPORTED_XLSX' : request.format === 'csv' ? 'DOCUMENT_EXPORTED_CSV' : 'DOCUMENT_PDF_DOWNLOADED',
        documentType: request.documentType,
        resourceId: activityId,
        format: request.format,
        rowCount: rows.length,
      });
    } catch (err) {
      await this.saveActivityLog({
        ...(existing || {
          id: activityId,
          tenantId,
          actorId,
          documentType: request.documentType,
          action: 'export_xlsx',
          format: request.format,
          rowCount: rows.length,
          sizeBytes: 0,
          createdAt: new Date().toISOString(),
        }),
        status: 'failed',
        errorMessage: (err as Error).message,
        completedAt: new Date().toISOString(),
      });
      throw err;
    }
  }

  private async buildExportBinary(
    tenantId: string,
    request: ExportRequestDto,
    columns: ExportColumnSpec[],
    rows: Array<Record<string, unknown>>,
  ): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
    const settings = await this.brandingService.getEngineSettings(tenantId);
    const branding = await this.brandingService.getBrandingProfile(tenantId);
    const dateTag = new Date().toISOString().slice(0, 10);
    const title = request.title || this.registry.getType(request.documentType).displayName;

    if (request.format === 'csv') {
      const buffer = this.csvExporter.generateCsvBuffer(columns, rows, {
        delimiter: request.csvOptions?.delimiter || settings.csvDefaultDelimiter,
        includeBom: request.csvOptions?.includeBom ?? settings.csvIncludeBom,
        dateFormat: request.csvOptions?.dateFormat || settings.csvDateFormat,
        numberDecimals: request.csvOptions?.numberDecimals,
      });
      return {
        buffer,
        mimeType: 'text/csv; charset=utf-8',
        filename: `elovira-${request.documentType}-${dateTag}.csv`,
      };
    }

    if (request.format === 'xlsx') {
      const buffer = await this.excelExporter.generateWorkbook(
        [
          {
            name: request.excelOptions?.worksheetName || title,
            title,
            subtitle: `${branding.clinicName} · Generated ${dateTag}`,
            columns,
            rows,
            metadataLines: [
              { label: 'Document Type', value: request.documentType },
              { label: 'Filters', value: JSON.stringify(request.filters || {}) },
            ],
          },
        ],
        {
          freezeHeader: request.excelOptions?.freezeHeader ?? settings.xlsxFreezeHeaderRow,
          autoFilter: request.excelOptions?.autoFilter ?? settings.xlsxIncludeAutoFilter,
          includeSummaryRow: request.excelOptions?.includeSummaryRow ?? settings.xlsxIncludeSummaryRow,
          includeTotalsFormula: request.excelOptions?.includeTotalsFormula ?? true,
          additionalSheets: request.excelOptions?.additionalSheets ?? true,
          currencyCode: request.excelOptions?.currencyCode,
        },
      );
      return {
        buffer,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: `elovira-${request.documentType}-${dateTag}.xlsx`,
      };
    }

    const metrics = this.paperSizeService.normalizeAndValidate(
      request.paperConfig || { orientation: 'landscape' },
      settings.defaultPaperPreset,
    );
    const { buffer } = await this.pdfGenerator.generatePdf({
      title,
      subtitle: `${branding.clinicName} · Generated ${dateTag} · ${rows.length} rows`,
      table: {
        headers: columns.map((c) => c.header),
        rows: rows.map((r) => columns.map((c) => (r[c.key] === null || r[c.key] === undefined ? '' : String(r[c.key])))),
      },
      paper: metrics.config,
      branding,
      includeHeaderFooter: settings.showHeaderFooterByDefault,
      includePageNumbers: settings.includePageNumbers,
      showBackgroundGraphics: settings.printBackgroundGraphics,
      enginePreference: settings.pdfEnginePreference,
    });

    return {
      buffer,
      mimeType: 'application/pdf',
      filename: `elovira-${request.documentType}-${dateTag}.pdf`,
    };
  }

  async recordActivityEvent(input: Omit<DocumentActivityLogDto, 'id' | 'createdAt'>): Promise<DocumentActivityLogDto> {
    const entry: DocumentActivityLogDto = {
      ...input,
      id: `docact_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString(),
    };
    await this.saveActivityLog(entry);
    return entry;
  }

  async listActivityLogs(
    tenantId: string,
    actor: AuthenticatedUser,
    limit = 50,
  ): Promise<DocumentActivityLogDto[]> {
    const canViewAll =
      actor.isSuperAdmin ||
      hasAnyPermission(actor.permissions || [], ['documents:audit:read', 'audit:read', 'documents:settings:read']);

    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          canViewAll
            ? `SELECT dal.*, TRIM(u.first_name || ' ' || u.last_name) AS actor_name, u.email AS actor_email
               FROM document_activity_logs dal
               LEFT JOIN users u ON u.id = dal.actor_id
               WHERE dal.tenant_id = $1 ORDER BY dal.created_at DESC LIMIT $2`
            : `SELECT dal.*, TRIM(u.first_name || ' ' || u.last_name) AS actor_name, u.email AS actor_email
               FROM document_activity_logs dal
               LEFT JOIN users u ON u.id = dal.actor_id
               WHERE dal.tenant_id = $1 AND dal.actor_id = $2 ORDER BY dal.created_at DESC LIMIT $3`,
          canViewAll ? [tenantId, limit] : [tenantId, actor.id, limit],
          tenantId,
        );
        return res.rows.map((r) => this.mapActivityRow(r));
      } catch (err) {
        this.logger.warn(`[DocumentExportJobsService] listActivityLogs warning: ${(err as Error).message}`);
      }
    }

    return Array.from(this.activityMemory.values())
      .filter((a) => a.tenantId === tenantId && (canViewAll || a.actorId === actor.id))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((item) => ({
        ...item,
        documentTypeName: item.documentTypeName || this.resolveDocumentTypeName(item.documentType),
      }));
  }

  async getActivityLog(tenantId: string, id: string): Promise<DocumentActivityLogDto> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT dal.*, TRIM(u.first_name || ' ' || u.last_name) AS actor_name, u.email AS actor_email
           FROM document_activity_logs dal
           LEFT JOIN users u ON u.id = dal.actor_id
           WHERE dal.id = $1 AND dal.tenant_id = $2 LIMIT 1`,
          [id, tenantId],
          tenantId,
        );
        if (res.rows[0]) return this.mapActivityRow(res.rows[0]);
      } catch {
        // Fallback to memory cache
      }
    }
    const mem = this.activityMemory.get(`${tenantId}:${id}`);
    if (!mem) throw new NotFoundException(`Export activity '${id}' not found`);
    return {
      ...mem,
      documentTypeName: mem.documentTypeName || this.resolveDocumentTypeName(mem.documentType),
    };
  }

  async downloadJobArtifact(
    tenantId: string,
    actor: AuthenticatedUser,
    jobId: string,
  ): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
    const job = await this.getActivityLog(tenantId, jobId);
    const canViewAll =
      actor.isSuperAdmin ||
      hasAnyPermission(actor.permissions || [], ['documents:audit:read', 'audit:read']);
    if (!canViewAll && job.actorId !== actor.id) {
      throw new ForbiddenException('You can only download your own export jobs');
    }
    if (job.expiresAt && new Date(job.expiresAt).getTime() < Date.now()) {
      throw new NotFoundException('Generated export artifact has expired under retention policy');
    }
    if (!job.fileId || !this.fileStorage) {
      throw new NotFoundException('Generated artifact binary is not stored for this job');
    }
    const content = await this.fileStorage.downloadFileContent(job.fileId, actor);
    return {
      buffer: content.buffer,
      mimeType: job.mimeType || content.metadata.mimeType,
      filename: job.fileName || content.metadata.originalName,
    };
  }

  async cleanupExpiredArtifacts(tenantId: string): Promise<{ expiredCount: number }> {
    let expiredCount = 0;
    const nowIso = new Date().toISOString();
    const expiredFileIds = new Set<string>();

    for (const [k, item] of this.activityMemory.entries()) {
      if (item.tenantId === tenantId && item.expiresAt && item.expiresAt < nowIso && item.status === 'completed') {
        if (item.fileId) expiredFileIds.add(item.fileId);
        this.activityMemory.set(k, { ...item, status: 'expired', fileId: undefined });
        expiredCount += 1;
      }
    }

    if (this.dbService?.getPool?.()) {
      const stale = await this.dbService.query<{ id: string; file_id: string | null }>(
        `SELECT id, file_id FROM document_activity_logs
         WHERE tenant_id = $1 AND status = 'completed' AND expires_at IS NOT NULL AND expires_at < CURRENT_TIMESTAMP`,
        [tenantId],
        tenantId,
      );
      stale.rows.forEach((r) => {
        if (r.file_id) expiredFileIds.add(r.file_id);
      });

      const res = await this.dbService.query(
        `UPDATE document_activity_logs
         SET status = 'expired', file_id = NULL
         WHERE tenant_id = $1 AND status = 'completed' AND expires_at IS NOT NULL AND expires_at < CURRENT_TIMESTAMP`,
        [tenantId],
        tenantId,
      );
      expiredCount = Math.max(expiredCount, res.rowCount ?? 0);
    }

    if (this.fileStorage && expiredFileIds.size > 0) {
      const systemActor: AuthenticatedUser = {
        id: 'system_cleanup',
        email: 'cleanup@internal',
        tenantId,
        roles: ['role_superadmin'],
        permissions: ['*'],
        isSuperAdmin: true,
      };
      for (const fId of expiredFileIds) {
        await this.fileStorage.deleteFile(fId, systemActor).catch(() => undefined);
      }
    }
    return { expiredCount };
  }

  async listPresets(tenantId: string, userId: string, documentType?: string): Promise<ExportPresetDto[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          documentType
            ? `SELECT * FROM document_export_presets WHERE tenant_id = $1 AND document_type = $2 AND (user_id = $3 OR is_shared = true) ORDER BY updated_at DESC`
            : `SELECT * FROM document_export_presets WHERE tenant_id = $1 AND (user_id = $2 OR is_shared = true) ORDER BY updated_at DESC`,
          documentType ? [tenantId, documentType, userId] : [tenantId, userId],
          tenantId,
        );
        return res.rows.map((r) => this.mapPresetRow(r));
      } catch (err) {
        this.logger.warn(`[DocumentExportJobsService] listPresets warning: ${(err as Error).message}`);
      }
    }
    return Array.from(this.presetMemory.values()).filter(
      (p) => p.tenantId === tenantId && (!documentType || p.documentType === documentType) && (p.userId === userId || p.isShared),
    );
  }

  async savePreset(
    tenantId: string,
    userId: string,
    input: Omit<ExportPresetDto, 'id' | 'tenantId' | 'userId' | 'createdAt' | 'updatedAt'> & { id?: string },
  ): Promise<ExportPresetDto> {
    const now = new Date().toISOString();
    const record: ExportPresetDto = {
      id: input.id || `exppre_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      userId,
      documentType: input.documentType,
      name: input.name.trim(),
      format: input.format,
      columns: input.columns || [],
      filters: input.filters || {},
      csvOptions: input.csvOptions || {},
      excelOptions: input.excelOptions || {},
      paperConfig: input.paperConfig || {},
      isShared: Boolean(input.isShared),
      createdAt: now,
      updatedAt: now,
    };
    this.presetMemory.set(`${tenantId}:${record.id}`, record);

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO document_export_presets
           (id, tenant_id, user_id, document_type, name, format, columns, filters, csv_options, excel_options, paper_config, is_shared, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12,$13,$14)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name, format = EXCLUDED.format, columns = EXCLUDED.columns,
           filters = EXCLUDED.filters, csv_options = EXCLUDED.csv_options,
           excel_options = EXCLUDED.excel_options, paper_config = EXCLUDED.paper_config,
           is_shared = EXCLUDED.is_shared, updated_at = EXCLUDED.updated_at`,
        [
          record.id,
          tenantId,
          userId,
          record.documentType,
          record.name,
          record.format,
          JSON.stringify(record.columns),
          JSON.stringify(record.filters),
          JSON.stringify(record.csvOptions),
          JSON.stringify(record.excelOptions),
          JSON.stringify(record.paperConfig),
          record.isShared,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }
    return record;
  }

  async deletePreset(tenantId: string, userId: string, id: string): Promise<{ deleted: boolean }> {
    this.presetMemory.delete(`${tenantId}:${id}`);
    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `DELETE FROM document_export_presets WHERE id = $1 AND tenant_id = $2 AND user_id = $3`,
        [id, tenantId, userId],
        tenantId,
      );
    }
    return { deleted: true };
  }

  private async saveActivityLog(log: DocumentActivityLogDto): Promise<void> {
    this.activityMemory.set(`${log.tenantId}:${log.id}`, log);
    if (!this.dbService?.getPool?.()) return;
    try {
      await this.dbService.query(
        `INSERT INTO document_activity_logs
           (id, tenant_id, actor_id, branch_id, document_type, template_code, template_version,
            action, format, target_entity_type, target_entity_id, row_count, status, file_id,
            file_name, mime_type, size_bytes, error_message, metadata_json, expires_at, created_at, completed_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb,$20,$21,$22)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status, file_id = EXCLUDED.file_id, file_name = EXCLUDED.file_name,
           mime_type = EXCLUDED.mime_type, size_bytes = EXCLUDED.size_bytes,
           error_message = EXCLUDED.error_message, expires_at = EXCLUDED.expires_at,
           completed_at = EXCLUDED.completed_at`,
        [
          log.id,
          log.tenantId,
          log.actorId,
          log.branchId || null,
          log.documentType,
          log.templateCode || null,
          log.templateVersion ?? null,
          log.action,
          log.format,
          log.targetEntityType || null,
          log.targetEntityId || null,
          log.rowCount,
          log.status,
          log.fileId || null,
          log.fileName || null,
          log.mimeType || null,
          log.sizeBytes,
          log.errorMessage || null,
          JSON.stringify(log.metadata || {}),
          log.expiresAt || null,
          log.createdAt,
          log.completedAt || null,
        ],
        log.tenantId,
      );
    } catch (err) {
      this.logger.warn(`[DocumentExportJobsService] saveActivityLog warning: ${(err as Error).message}`);
    }
  }

  private resolveDocumentTypeName(type: string): string | undefined {
    try {
      return this.registry.getType(type).displayName;
    } catch {
      return undefined;
    }
  }

  private mapActivityRow(r: Record<string, unknown>): DocumentActivityLogDto {
    const documentType = String(r.document_type);
    const actorNameRaw = r.actor_name ? String(r.actor_name).trim() : '';
    const actorEmailRaw = r.actor_email ? String(r.actor_email).trim() : '';
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      actorId: String(r.actor_id),
      actorName: actorNameRaw || actorEmailRaw || undefined,
      branchId: r.branch_id ? String(r.branch_id) : undefined,
      documentType,
      documentTypeName: this.resolveDocumentTypeName(documentType),
      templateCode: r.template_code ? String(r.template_code) : undefined,
      templateVersion: r.template_version ? Number(r.template_version) : undefined,
      action: (String(r.action) as DocumentActivityLogDto['action']),
      format: (String(r.format) as DocumentActivityLogDto['format']),
      targetEntityType: r.target_entity_type ? String(r.target_entity_type) : undefined,
      targetEntityId: r.target_entity_id ? String(r.target_entity_id) : undefined,
      rowCount: Number(r.row_count ?? 0),
      status: (String(r.status) as DocumentActivityLogDto['status']),
      fileId: r.file_id ? String(r.file_id) : undefined,
      fileName: r.file_name ? String(r.file_name) : undefined,
      mimeType: r.mime_type ? String(r.mime_type) : undefined,
      sizeBytes: Number(r.size_bytes ?? 0),
      errorMessage: r.error_message ? String(r.error_message) : undefined,
      metadata: typeof r.metadata_json === 'object' ? (r.metadata_json as Record<string, unknown>) : undefined,
      expiresAt: r.expires_at ? new Date(String(r.expires_at)).toISOString() : undefined,
      createdAt: new Date(String(r.created_at)).toISOString(),
      completedAt: r.completed_at ? new Date(String(r.completed_at)).toISOString() : undefined,
    };
  }

  private mapPresetRow(r: Record<string, unknown>): ExportPresetDto {
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      userId: String(r.user_id),
      documentType: String(r.document_type),
      name: String(r.name),
      format: (String(r.format) as ExportPresetDto['format']),
      columns: Array.isArray(r.columns) ? (r.columns as ExportColumnSpec[]) : [],
      filters: (r.filters as Record<string, unknown>) || {},
      csvOptions: (r.csv_options as ExportPresetDto['csvOptions']) || {},
      excelOptions: (r.excel_options as ExportPresetDto['excelOptions']) || {},
      paperConfig: (r.paper_config as ExportPresetDto['paperConfig']) || {},
      isShared: Boolean(r.is_shared),
      createdAt: new Date(String(r.created_at)).toISOString(),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }
}
