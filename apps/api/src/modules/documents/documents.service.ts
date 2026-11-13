/**
 * @fileoverview Document Generation, Templates & Printing Service (Module 25)
 * @module modules/documents/documents.service
 * @description
 * High-performance enterprise document template engine providing:
 * - Variable token replacement (`{{variable}}`)
 * - Collection loop evaluation (`{{#each items}} ... {{/each}}`)
 * - Header/footer branding layout synthesis
 * - Tenant-isolated template cataloging
 *
 * @enterprise-standard MNC Enterprise Document Templating Standard
 */

import { Injectable, Logger, ConflictException, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import { DocumentTemplateRecord, RenderedDocumentResult } from './documents.types';
import { CreateTemplateDto } from './dtos/create-template.dto';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // tenantId -> Map<templateCode, DocumentTemplateRecord>
  private readonly templates = new Map<string, Map<string, DocumentTemplateRecord>>();

  /**
   * Registers a new document template under the calling tenant scope.
   */
  async createTemplate(tenantId: string, dto: CreateTemplateDto): Promise<DocumentTemplateRecord> {
    let tenantTemplates = this.templates.get(tenantId);
    if (!tenantTemplates) {
      tenantTemplates = new Map();
      this.templates.set(tenantId, tenantTemplates);
    }

    const code = dto.code.toUpperCase();
    if (tenantTemplates.has(code)) {
      throw new ConflictException(`Document template '${code}' already exists for tenant '${tenantId}'`);
    }

    const template: DocumentTemplateRecord = {
      id: `tmpl_${crypto.randomBytes(8).toString('hex')}`,
      code,
      name: dto.name,
      format: dto.format,
      content: dto.content,
      headerTemplate: dto.headerTemplate,
      footerTemplate: dto.footerTemplate,
      tenantId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    tenantTemplates.set(code, template);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO document_templates (id, code, name, format, content, header_template, footer_template, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [template.id, template.code, template.name, template.format, template.content, template.headerTemplate || null, template.footerTemplate || null, tenantId, template.createdAt, template.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[DocumentsService] DB template write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[DocumentsService] Created template '${template.code}' (${template.name}) for tenant: ${tenantId}`);
    return template;
  }

  /**
   * Lists all document templates available for a tenant.
   */
  async listTemplates(tenantId: string): Promise<DocumentTemplateRecord[]> {
    const tenantTemplates = this.templates.get(tenantId);
    return tenantTemplates ? Array.from(tenantTemplates.values()) : [];
  }

  /**
   * Renders a document template with dynamic runtime context values.
   * Supports `{{variable}}` substitution and `{{#each list}}...{{/each}}` iterative blocks.
   *
   * @param tenantId - Tenant scope.
   * @param templateCode - Template identifier.
   * @param context - Variable values map.
   */
  async renderDocument(
    tenantId: string,
    templateCode: string,
    context: Record<string, unknown>,
  ): Promise<RenderedDocumentResult> {
    const tenantTemplates = this.templates.get(tenantId);
    const template = tenantTemplates ? tenantTemplates.get(templateCode.toUpperCase()) : null;

    if (!template) {
      throw new NotFoundException(`Document template '${templateCode}' not found for tenant '${tenantId}'`);
    }

    // Assemble body with header and footer before token interpolation
    let fullOutput = template.content;
    if (template.headerTemplate) {
      fullOutput = `${template.headerTemplate}\n${fullOutput}`;
    }
    if (template.footerTemplate) {
      fullOutput = `${fullOutput}\n${template.footerTemplate}`;
    }

    // Process {{#each listKey}}...{{/each}} loop blocks
    const loopRegex = /\{\{#each\s+(\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g;
    fullOutput = fullOutput.replace(loopRegex, (match, arrayKey, innerContent) => {
      const arr = context[arrayKey];
      if (!Array.isArray(arr)) return '';

      return arr
        .map((item) => {
          let itemRendered = innerContent;
          if (typeof item === 'object' && item !== null) {
            for (const [k, v] of Object.entries(item)) {
              itemRendered = itemRendered.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v ?? ''));
            }
          } else {
            itemRendered = itemRendered.replace(/\{\{this\}\}/g, String(item ?? ''));
          }
          return itemRendered;
        })
        .join('');
    });

    // Process direct {{key}} substitutions
    for (const [key, value] of Object.entries(context)) {
      if (typeof value !== 'object') {
        const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        fullOutput = fullOutput.replace(regex, String(value ?? ''));
      }
    }

    this.logger.log(`[DocumentsService] Rendered document for template ${template.code} for tenant: ${tenantId}`);
    return {
      templateCode: template.code,
      format: template.format,
      content: fullOutput.trim(),
      renderedAt: new Date(),
    };
  }
}
