/**
 * @fileoverview Enterprise Document Template Management & Versioning Service
 * @module modules/documents/services/document-templates.service
 */

import { BadRequestException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  DocumentCategory,
  DocumentTemplateDto,
  DocumentTemplateVersionDto,
  PaperConfig,
  TemplateStatus,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { AuditService } from '../../audit/audit.service';
import { PaperSizeService } from '../engine/paper-size.service';
import { TemplateCompilerService } from '../engine/template-compiler.service';
import { SYSTEM_DEFAULT_TEMPLATES } from '../registry/default-templates.seed';
import { DocumentTypeRegistryService } from '../registry/document-type-registry.service';

export interface UpsertDocumentTemplateInput {
  code: string;
  name: string;
  documentType?: string;
  category?: DocumentCategory;
  format?: 'html' | 'text' | 'markdown';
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

@Injectable()
export class DocumentTemplatesService {
  private readonly logger = new Logger(DocumentTemplatesService.name);
  private readonly memoryTemplates = new Map<string, Map<string, DocumentTemplateDto>>();
  private readonly memoryVersions = new Map<string, DocumentTemplateVersionDto[]>();

  constructor(
    private readonly paperSizeService: PaperSizeService,
    private readonly templateCompiler: TemplateCompilerService,
    private readonly registry: DocumentTypeRegistryService,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  private ensureTenantSeededInMemory(tenantId: string): Map<string, DocumentTemplateDto> {
    let tenantMap = this.memoryTemplates.get(tenantId);
    if (!tenantMap) {
      tenantMap = new Map<string, DocumentTemplateDto>();
      const now = new Date().toISOString();
      for (const seed of SYSTEM_DEFAULT_TEMPLATES) {
        tenantMap.set(seed.code, {
          id: `tpl_${tenantId}_${seed.code.toLowerCase()}`,
          tenantId,
          code: seed.code,
          name: seed.name,
          documentType: seed.documentType,
          category: seed.category,
          format: 'html',
          version: 1,
          status: 'active',
          isDefault: seed.code !== 'THERMAL_RECEIPT_80MM',
          isSystem: true,
          description: seed.description,
          content: seed.content.trim(),
          headerTemplate: seed.headerTemplate,
          footerTemplate: seed.footerTemplate,
          paperConfig: seed.paperConfig,
          blocksSchema: { showClinicHeader: true, showClinicLogo: true, showPageNumbers: true, showFooter: true },
          createdAt: now,
          updatedAt: now,
        });
      }
      this.memoryTemplates.set(tenantId, tenantMap);
    }
    return tenantMap;
  }

  async listTemplates(
    tenantId: string,
    filters?: { documentType?: string; status?: TemplateStatus | 'all' },
  ): Promise<DocumentTemplateDto[]> {
    const seededMap = this.ensureTenantSeededInMemory(tenantId);
    const merged = new Map<string, DocumentTemplateDto>(seededMap);

    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM document_templates WHERE tenant_id = $1 ORDER BY is_default DESC, updated_at DESC`,
          [tenantId],
          tenantId,
        );
        for (const row of res.rows) {
          const dto = this.mapTemplateRow(row);
          merged.set(dto.code, dto);
          seededMap.set(dto.code, dto);
        }
      } catch (err) {
        this.logger.warn(`[DocumentTemplatesService] listTemplates DB warning: ${(err as Error).message}`);
      }
    }

    return Array.from(merged.values()).filter((t) => {
      if (filters?.documentType && t.documentType !== filters.documentType) return false;
      if (filters?.status && filters.status !== 'all' && t.status !== filters.status) return false;
      return true;
    });
  }

  async getTemplateByCode(tenantId: string, code: string): Promise<DocumentTemplateDto> {
    const normalized = code.toUpperCase();
    const list = await this.listTemplates(tenantId, { status: 'all' });
    const found = list.find((t) => t.code === normalized);
    if (!found) {
      throw new NotFoundException(`Document template '${normalized}' not found`);
    }
    return found;
  }

  async resolveTemplate(
    tenantId: string,
    options: { templateCode?: string; documentType?: string },
  ): Promise<DocumentTemplateDto> {
    const list = await this.listTemplates(tenantId, { status: 'active' });
    if (options.templateCode) {
      const match = list.find((t) => t.code === options.templateCode!.toUpperCase());
      if (match) return match;
    }
    if (options.documentType) {
      const defaultForType = list.find((t) => t.documentType === options.documentType && t.isDefault);
      if (defaultForType) return defaultForType;
      const anyForType = list.find((t) => t.documentType === options.documentType);
      if (anyForType) return anyForType;
    }
    return this.getTemplateByCode(tenantId, options.templateCode || 'GENERIC_REPORT_TABLE');
  }

  async createOrUpdateTemplate(
    tenantId: string,
    actorId: string,
    input: UpsertDocumentTemplateInput,
    existingId?: string,
  ): Promise<DocumentTemplateDto> {
    const code = input.code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    if (!code) throw new BadRequestException('Template code is required');

    const known = this.registry.getPlaceholderSet(input.documentType);
    const bodyCheck = this.templateCompiler.validate(input.content, known);
    if (!bodyCheck.valid) {
      throw new BadRequestException(`Template validation failed: ${bodyCheck.errors.join('; ')}`);
    }
    if (input.headerTemplate) {
      const hCheck = this.templateCompiler.validate(input.headerTemplate);
      if (!hCheck.valid) throw new BadRequestException(`Header validation failed: ${hCheck.errors.join('; ')}`);
    }
    if (input.footerTemplate) {
      const fCheck = this.templateCompiler.validate(input.footerTemplate);
      if (!fCheck.valid) throw new BadRequestException(`Footer validation failed: ${fCheck.errors.join('; ')}`);
    }

    const paperMetrics = this.paperSizeService.normalizeAndValidate(input.paperConfig);
    const tenantMap = this.ensureTenantSeededInMemory(tenantId);
    const prior = existingId
      ? Array.from(tenantMap.values()).find((t) => t.id === existingId)
      : tenantMap.get(code);

    const now = new Date().toISOString();
    const nextVersion = prior ? prior.version + 1 : 1;
    const record: DocumentTemplateDto = {
      id: prior?.id || existingId || `tpl_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      code,
      name: input.name.trim(),
      documentType: input.documentType || prior?.documentType || 'custom_report_table',
      category: input.category || prior?.category || 'clinical',
      format: input.format || prior?.format || 'html',
      version: nextVersion,
      status: input.status || prior?.status || 'active',
      isDefault: input.isDefault ?? prior?.isDefault ?? false,
      isSystem: prior?.isSystem ?? false,
      description: input.description ?? prior?.description,
      content: input.content,
      headerTemplate: input.headerTemplate ?? prior?.headerTemplate,
      footerTemplate: input.footerTemplate ?? prior?.footerTemplate,
      customCss: input.customCss ?? prior?.customCss,
      paperPresetId: input.paperPresetId ?? prior?.paperPresetId,
      paperConfig: paperMetrics.config,
      blocksSchema: input.blocksSchema ?? prior?.blocksSchema ?? {},
      watermarkText: input.watermarkText ?? prior?.watermarkText,
      localeCode: input.localeCode ?? prior?.localeCode,
      createdAt: prior?.createdAt || now,
      updatedAt: now,
    };

    if (record.isDefault && record.status === 'active') {
      for (const tpl of tenantMap.values()) {
        if (tpl.documentType === record.documentType && tpl.code !== record.code) {
          tpl.isDefault = false;
        }
      }
    }

    tenantMap.set(record.code, record);
    await this.persistTemplateAndVersion(tenantId, actorId, record, input.changeSummary);

    if (this.auditService) {
      await this.auditService.log({
        actorId,
        action: prior ? 'DOCUMENT_TEMPLATE_UPDATED' : 'DOCUMENT_TEMPLATE_CREATED',
        resource: 'document_templates',
        resourceId: record.id,
        details: { code: record.code, version: record.version, documentType: record.documentType, status: record.status },
        explicitTenantId: tenantId,
      });
    }

    return record;
  }

  async duplicateTemplate(tenantId: string, actorId: string, idOrCode: string, newName?: string): Promise<DocumentTemplateDto> {
    const all = await this.listTemplates(tenantId, { status: 'all' });
    const src = all.find((t) => t.id === idOrCode || t.code === idOrCode.toUpperCase());
    if (!src) throw new NotFoundException(`Template '${idOrCode}' not found`);
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    return this.createOrUpdateTemplate(tenantId, actorId, {
      code: `${src.code}_COPY_${suffix}`,
      name: newName?.trim() || `${src.name} (Copy)`,
      documentType: src.documentType,
      category: src.category,
      format: src.format,
      content: src.content,
      headerTemplate: src.headerTemplate,
      footerTemplate: src.footerTemplate,
      customCss: src.customCss,
      paperConfig: src.paperConfig,
      blocksSchema: src.blocksSchema,
      watermarkText: src.watermarkText,
      localeCode: src.localeCode,
      status: 'draft',
      isDefault: false,
      changeSummary: `Cloned from ${src.code} v${src.version}`,
    });
  }

  async updateStatus(tenantId: string, actorId: string, idOrCode: string, status: TemplateStatus): Promise<DocumentTemplateDto> {
    const all = await this.listTemplates(tenantId, { status: 'all' });
    const src = all.find((t) => t.id === idOrCode || t.code === idOrCode.toUpperCase());
    if (!src) throw new NotFoundException(`Template '${idOrCode}' not found`);
    return this.createOrUpdateTemplate(
      tenantId,
      actorId,
      { ...src, status, isDefault: status === 'active' ? src.isDefault : false, changeSummary: `Status changed to ${status}` },
      src.id,
    );
  }

  async setDefaultTemplate(tenantId: string, actorId: string, idOrCode: string): Promise<DocumentTemplateDto> {
    const all = await this.listTemplates(tenantId, { status: 'all' });
    const src = all.find((t) => t.id === idOrCode || t.code === idOrCode.toUpperCase());
    if (!src) throw new NotFoundException(`Template '${idOrCode}' not found`);
    return this.createOrUpdateTemplate(
      tenantId,
      actorId,
      { ...src, status: 'active', isDefault: true, changeSummary: `Promoted as default for ${src.documentType}` },
      src.id,
    );
  }

  async listVersions(tenantId: string, templateId: string): Promise<DocumentTemplateVersionDto[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM document_template_versions WHERE tenant_id = $1 AND template_id = $2 ORDER BY version DESC`,
          [tenantId, templateId],
          tenantId,
        );
        if (res.rows.length > 0) {
          return res.rows.map((r) => ({
            id: String(r.id),
            templateId: String(r.template_id),
            version: Number(r.version),
            name: String(r.name),
            format: (String(r.format || 'html') as 'html' | 'text' | 'markdown'),
            content: String(r.content),
            headerTemplate: r.header_template ? String(r.header_template) : undefined,
            footerTemplate: r.footer_template ? String(r.footer_template) : undefined,
            customCss: r.custom_css ? String(r.custom_css) : undefined,
            paperConfig: this.parseJson<PaperConfig>(r.paper_config, this.paperSizeService.getDefaultPaperConfig('A4')),
            watermarkText: r.watermark_text ? String(r.watermark_text) : undefined,
            changeSummary: r.change_summary ? String(r.change_summary) : undefined,
            createdBy: r.created_by ? String(r.created_by) : undefined,
            createdAt: new Date(String(r.created_at)).toISOString(),
          }));
        }
      } catch (err) {
        this.logger.warn(`[DocumentTemplatesService] listVersions DB warning: ${(err as Error).message}`);
      }
    }
    return [...(this.memoryVersions.get(`${tenantId}:${templateId}`) || [])].reverse();
  }

  async rollbackVersion(tenantId: string, actorId: string, templateId: string, version: number): Promise<DocumentTemplateDto> {
    const versions = await this.listVersions(tenantId, templateId);
    const target = versions.find((v) => v.version === version);
    if (!target) throw new NotFoundException(`Version ${version} not found for template '${templateId}'`);
    const all = await this.listTemplates(tenantId, { status: 'all' });
    const current = all.find((t) => t.id === templateId);
    if (!current) throw new NotFoundException(`Template '${templateId}' not found`);
    return this.createOrUpdateTemplate(
      tenantId,
      actorId,
      {
        code: current.code,
        name: target.name,
        documentType: current.documentType,
        category: current.category,
        format: target.format,
        content: target.content,
        headerTemplate: target.headerTemplate,
        footerTemplate: target.footerTemplate,
        customCss: target.customCss,
        paperConfig: target.paperConfig,
        watermarkText: target.watermarkText,
        changeSummary: `Rolled back to v${version}`,
      },
      current.id,
    );
  }

  private async persistTemplateAndVersion(
    tenantId: string,
    actorId: string,
    record: DocumentTemplateDto,
    changeSummary?: string,
  ): Promise<void> {
    const versionEntry: DocumentTemplateVersionDto = {
      id: `tplv_${crypto.randomBytes(8).toString('hex')}`,
      templateId: record.id,
      version: record.version,
      name: record.name,
      format: record.format,
      content: record.content,
      headerTemplate: record.headerTemplate,
      footerTemplate: record.footerTemplate,
      customCss: record.customCss,
      paperConfig: record.paperConfig,
      watermarkText: record.watermarkText,
      changeSummary: changeSummary || `Saved v${record.version}`,
      createdBy: actorId,
      createdAt: record.updatedAt,
    };
    const key = `${tenantId}:${record.id}`;
    const list = this.memoryVersions.get(key) || [];
    list.push(versionEntry);
    this.memoryVersions.set(key, list);

    if (!this.dbService?.getPool?.()) return;

    try {
      if (record.isDefault && record.status === 'active' && record.documentType) {
        await this.dbService.query(
          `UPDATE document_templates SET is_default = false
           WHERE tenant_id = $1 AND document_type = $2 AND code <> $3`,
          [tenantId, record.documentType, record.code],
          tenantId,
        );
      }

      const persisted = await this.dbService.query<{ id: string }>(
        `INSERT INTO document_templates
           (id, code, name, document_type, category, format, version, status, is_default, is_system,
            description, content, header_template, footer_template, custom_css, paper_preset_id,
            paper_config, blocks_schema, watermark_text, locale_code, tenant_id, created_by, updated_by, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18::jsonb,$19,$20,$21,$22,$22,$23,$24)
         ON CONFLICT (tenant_id, code) DO UPDATE SET
           name = EXCLUDED.name, document_type = EXCLUDED.document_type, category = EXCLUDED.category,
           format = EXCLUDED.format, version = EXCLUDED.version, status = EXCLUDED.status,
           is_default = EXCLUDED.is_default, description = EXCLUDED.description,
           content = EXCLUDED.content, header_template = EXCLUDED.header_template,
           footer_template = EXCLUDED.footer_template, custom_css = EXCLUDED.custom_css,
           paper_preset_id = EXCLUDED.paper_preset_id, paper_config = EXCLUDED.paper_config,
           blocks_schema = EXCLUDED.blocks_schema, watermark_text = EXCLUDED.watermark_text,
           locale_code = EXCLUDED.locale_code, updated_by = EXCLUDED.updated_by, updated_at = EXCLUDED.updated_at
         RETURNING id`,
        [
          record.id,
          record.code,
          record.name,
          record.documentType,
          record.category,
          record.format,
          record.version,
          record.status,
          record.isDefault,
          record.isSystem,
          record.description || null,
          record.content,
          record.headerTemplate || null,
          record.footerTemplate || null,
          record.customCss || null,
          record.paperPresetId || null,
          JSON.stringify(record.paperConfig),
          JSON.stringify(record.blocksSchema || {}),
          record.watermarkText || null,
          record.localeCode || null,
          tenantId,
          actorId,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );

      const finalTemplateId = persisted.rows[0]?.id || record.id;
      await this.dbService.query(
        `INSERT INTO document_template_versions
           (id, template_id, tenant_id, version, name, format, content, header_template, footer_template,
            custom_css, paper_config, blocks_schema, watermark_text, change_summary, created_by, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15,$16)
         ON CONFLICT (template_id, version) DO NOTHING`,
        [
          versionEntry.id,
          finalTemplateId,
          tenantId,
          record.version,
          record.name,
          record.format,
          record.content,
          record.headerTemplate || null,
          record.footerTemplate || null,
          record.customCss || null,
          JSON.stringify(record.paperConfig),
          JSON.stringify(record.blocksSchema || {}),
          record.watermarkText || null,
          versionEntry.changeSummary || null,
          actorId,
          record.updatedAt,
        ],
        tenantId,
      );
    } catch (err) {
      this.logger.warn(`[DocumentTemplatesService] Persist template warning: ${(err as Error).message}`);
    }
  }

  private mapTemplateRow(r: Record<string, unknown>): DocumentTemplateDto {
    const fallbackPaper = this.paperSizeService.getDefaultPaperConfig('A4');
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      code: String(r.code),
      name: String(r.name),
      documentType: String(r.document_type || 'custom_report_table'),
      category: (String(r.category || 'clinical') as DocumentCategory),
      format: (String(r.format || 'html') as 'html' | 'text' | 'markdown'),
      version: Number(r.version ?? 1),
      status: (String(r.status || 'active') as TemplateStatus),
      isDefault: Boolean(r.is_default),
      isSystem: Boolean(r.is_system),
      description: r.description ? String(r.description) : undefined,
      content: String(r.content),
      headerTemplate: r.header_template ? String(r.header_template) : undefined,
      footerTemplate: r.footer_template ? String(r.footer_template) : undefined,
      customCss: r.custom_css ? String(r.custom_css) : undefined,
      paperPresetId: r.paper_preset_id ? String(r.paper_preset_id) : undefined,
      paperConfig: this.parseJson<PaperConfig>(r.paper_config, fallbackPaper),
      blocksSchema: this.parseJson<Record<string, unknown>>(r.blocks_schema, {}),
      watermarkText: r.watermark_text ? String(r.watermark_text) : undefined,
      localeCode: r.locale_code ? String(r.locale_code) : undefined,
      createdAt: new Date(String(r.created_at)).toISOString(),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }

  private parseJson<T>(raw: unknown, fallback: T): T {
    if (!raw) return fallback;
    if (typeof raw === 'string') {
      try { return JSON.parse(raw) as T; } catch { return fallback; }
    }
    if (typeof raw === 'object' && Object.keys(raw as object).length === 0) return fallback;
    return raw as T;
  }
}
