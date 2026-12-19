/**
 * @fileoverview Submittable & Amendable Document Ledger Service
 * @module modules/documents/ledger/ledger.service
 * @description
 * Implements Frappe-style immutable document lifecycle:
 * - Draft (0) -> Submitted (1): Freezes record against any mutation (Throws BadRequestException).
 * - Submitted (1) -> Cancelled (2): Voids the record with an immutable cancellation reason.
 * - Cancelled (2) -> Amended Draft: Spawns an amended draft with reference link ('amended_from')
 *   and incremented amendment revision counter.
 * - Dual-mode persistence: live PostgreSQL ledger_documents table with RLS, plus in-memory fallback.
 *
 * @enterprise-standard FDA 21 CFR Part 11, GAAP, & SOX Immutable Audit Chain
 */

import { Injectable, Logger, BadRequestException, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { RequestContext } from '../../../common/context/request-context';
import { AuditService } from '../../audit/audit.service';
import { DocStatus, LedgerDocument, AmendmentChainNode } from './ledger.types';
import * as crypto from 'crypto';

@Injectable()
export class LedgerService {
  private readonly logger = new Logger(LedgerService.name);
  private readonly memoryStore = new Map<string, LedgerDocument>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  /**
   * Creates an initial draft document in docstatus 0.
   */
  async createDraft(
    tenantId: string,
    entityType: string,
    payload: Record<string, unknown>,
  ): Promise<LedgerDocument> {
    const id = `doc_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();

    const doc: LedgerDocument = {
      id,
      tenantId,
      entityType,
      docstatus: DocStatus.DRAFT,
      amendedFrom: null,
      amendmentVersion: 0,
      payload,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO ledger_documents (id, tenant_id, entity_type, docstatus, amended_from, amendment_version, payload, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [id, tenantId, entityType, doc.docstatus, doc.amendedFrom, doc.amendmentVersion, JSON.stringify(payload), now, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[LedgerService] DB write failed: ${(err as Error).message}`);
      }
    }

    this.memoryStore.set(`${tenantId}:${id}`, doc);
    this.logger.log(`[LedgerService] Created draft ${entityType} (${id}) for tenant: ${tenantId}`);
    return doc;
  }

  /**
   * Submits a draft document, freezing it permanently against edits.
   */
  async submit(tenantId: string, id: string): Promise<LedgerDocument> {
    const doc = await this.getById(tenantId, id);

    if (doc.docstatus === DocStatus.SUBMITTED) {
      throw new BadRequestException(`Document ${id} is already submitted and permanently immutable`);
    }
    if (doc.docstatus === DocStatus.CANCELLED) {
      throw new BadRequestException(`Cannot submit cancelled document ${id}. You must amend it instead.`);
    }

    doc.docstatus = DocStatus.SUBMITTED;
    doc.submittedAt = new Date().toISOString();
    doc.updatedAt = doc.submittedAt;

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE ledger_documents
           SET docstatus = $1, submitted_at = $2, updated_at = $2
           WHERE tenant_id = $3 AND id = $4`,
          [DocStatus.SUBMITTED, doc.submittedAt, tenantId, id],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[LedgerService] DB submit failed: ${(err as Error).message}`);
      }
    }

    this.memoryStore.set(`${tenantId}:${id}`, doc);
    await this.auditService?.log({
      actorId: RequestContext.getUserId() || 'system',
      action: 'LEDGER_DOCUMENT_SUBMITTED',
      resource: 'ledger_documents',
      resourceId: id,
      details: { entityType: doc.entityType, docstatus: doc.docstatus },
      explicitTenantId: tenantId,
    });
    this.logger.log(`[LedgerService] Submitted and FROZE ${doc.entityType} (${id})`);
    return doc;
  }

  /**
   * Cancels a submitted document with a mandatory audit reason.
   */
  async cancel(tenantId: string, id: string, reason: string): Promise<LedgerDocument> {
    const doc = await this.getById(tenantId, id);

    if (doc.docstatus !== DocStatus.SUBMITTED) {
      throw new BadRequestException(`Only submitted documents can be cancelled. Current status: ${doc.docstatus}`);
    }

    doc.docstatus = DocStatus.CANCELLED;
    doc.cancelledAt = new Date().toISOString();
    doc.cancellationReason = reason;
    doc.updatedAt = doc.cancelledAt;

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE ledger_documents
           SET docstatus = $1, cancelled_at = $2, cancellation_reason = $3, updated_at = $2
           WHERE tenant_id = $4 AND id = $5`,
          [DocStatus.CANCELLED, doc.cancelledAt, reason, tenantId, id],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[LedgerService] DB cancel failed: ${(err as Error).message}`);
      }
    }

    this.memoryStore.set(`${tenantId}:${id}`, doc);
    await this.auditService?.log({
      actorId: RequestContext.getUserId() || 'system',
      action: 'LEDGER_DOCUMENT_CANCELLED',
      resource: 'ledger_documents',
      resourceId: id,
      details: { entityType: doc.entityType, reason },
      explicitTenantId: tenantId,
    });
    this.logger.log(`[LedgerService] Cancelled ${doc.entityType} (${id}): ${reason}`);
    return doc;
  }

  /**
   * Amends a cancelled document, generating a new draft that references the original.
   */
  async amend(
    tenantId: string,
    id: string,
    updatedPayload: Record<string, unknown>,
  ): Promise<LedgerDocument> {
    const original = await this.getById(tenantId, id);

    if (original.docstatus !== DocStatus.CANCELLED) {
      throw new BadRequestException(`Only cancelled documents can be amended. Current status: ${original.docstatus}`);
    }

    const newId = `${original.id}-${original.amendmentVersion + 1}`;
    const now = new Date().toISOString();

    const amendedDoc: LedgerDocument = {
      id: newId,
      tenantId,
      entityType: original.entityType,
      docstatus: DocStatus.DRAFT,
      amendedFrom: original.id,
      amendmentVersion: original.amendmentVersion + 1,
      payload: updatedPayload,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO ledger_documents (id, tenant_id, entity_type, docstatus, amended_from, amendment_version, payload, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [newId, tenantId, amendedDoc.entityType, amendedDoc.docstatus, amendedDoc.amendedFrom, amendedDoc.amendmentVersion, JSON.stringify(updatedPayload), now, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[LedgerService] DB amend failed: ${(err as Error).message}`);
      }
    }

    this.memoryStore.set(`${tenantId}:${newId}`, amendedDoc);
    this.logger.log(`[LedgerService] Amended cancelled document ${id} -> ${newId} (Rev ${amendedDoc.amendmentVersion})`);
    return amendedDoc;
  }

  /**
   * Retrieves a document by its ID and tenant partition.
   */
  async getById(tenantId: string, id: string): Promise<LedgerDocument> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT * FROM ledger_documents WHERE tenant_id = $1 AND id = $2`,
          [tenantId, id],
          tenantId,
        );
        if (res.rows.length > 0) {
          const row = res.rows[0];
          const doc: LedgerDocument = {
            id: row.id,
            tenantId: row.tenant_id,
            entityType: row.entity_type,
            docstatus: row.docstatus,
            amendedFrom: row.amended_from,
            amendmentVersion: row.amendment_version,
            submittedAt: row.submitted_at ? new Date(row.submitted_at).toISOString() : undefined,
            cancelledAt: row.cancelled_at ? new Date(row.cancelled_at).toISOString() : undefined,
            cancellationReason: row.cancellation_reason,
            payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
            createdAt: new Date(row.created_at).toISOString(),
            updatedAt: new Date(row.updated_at).toISOString(),
          };
          this.memoryStore.set(`${tenantId}:${id}`, doc);
          return doc;
        }
      } catch (err) {
        this.logger.warn(`[LedgerService] DB getById failed: ${(err as Error).message}`);
      }
    }

    const doc = this.memoryStore.get(`${tenantId}:${id}`);
    if (!doc) {
      throw new NotFoundException(`Ledger document '${id}' not found for tenant '${tenantId}'`);
    }
    return doc;
  }

  /**
   * Returns the complete revision ancestry/lineage chain for an amended document.
   */
  async getLineage(tenantId: string, id: string): Promise<AmendmentChainNode[]> {
    const chain: AmendmentChainNode[] = [];
    let currentId: string | null = id;

    // Follow 'amendedFrom' pointers backwards to the root ancestor
    while (currentId) {
      try {
        const doc: LedgerDocument = await this.getById(tenantId, currentId);
        chain.unshift({
          id: doc.id,
          docstatus: doc.docstatus,
          amendmentVersion: doc.amendmentVersion,
          submittedAt: doc.submittedAt,
          cancelledAt: doc.cancelledAt,
        });
        currentId = doc.amendedFrom;
      } catch {
        break;
      }
    }

    return chain;
  }
}
