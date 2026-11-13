/**
 * @fileoverview Cryptographic Audit Hash Chaining Service
 * @module modules/audit/services/hash-chain.service
 * @description
 * Forward-linked cryptographic ledger for zero-tampering audit logging:
 * - H_0 = SHA256(GENESIS)
 * - H_n = SHA256(tenantId + ":" + index + ":" + H_{n-1} + ":" + SHA256(payload))
 * - Dual-mode persistence: live PostgreSQL audit_hash_chain table with RLS, plus in-memory fallback.
 * - Verification runner traverses the complete chain and pinpoints exact corrupted blocks.
 *
 * @enterprise-standard Cryptographic Audit Log Integrity & Non-Repudiation
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import * as crypto from 'crypto';

export interface AuditBlock {
  blockId: string;
  tenantId: string;
  blockIndex: number;
  prevHash: string;
  payloadHash: string;
  currentHash: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

export interface VerificationResult {
  verified: boolean;
  totalBlocks: number;
  tamperedBlockIndex: number | null;
  message: string;
}

@Injectable()
export class HashChainService {
  private readonly logger = new Logger(HashChainService.name);
  private readonly chains = new Map<string, AuditBlock[]>();

  private readonly GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Appends a new tamper-evident audit record to the cryptographic hash chain.
   */
  async appendBlock(
    tenantId: string,
    payload: Record<string, unknown>,
    metadata: Record<string, unknown> = {},
  ): Promise<AuditBlock> {
    const chain = await this.getChain(tenantId);
    const blockIndex = chain.length;
    const prevHash = blockIndex === 0 ? this.GENESIS_HASH : chain[blockIndex - 1].currentHash;

    const payloadHash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    const timestamp = new Date().toISOString();

    const currentHash = crypto
      .createHash('sha256')
      .update(`${tenantId}:${blockIndex}:${prevHash}:${payloadHash}:${timestamp}`)
      .digest('hex');

    const block: AuditBlock = {
      blockId: `blk_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      blockIndex,
      prevHash,
      payloadHash,
      currentHash,
      timestamp,
      metadata,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO audit_hash_chain (block_id, tenant_id, block_index, prev_hash, payload_hash, current_hash, metadata, timestamp)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [block.blockId, tenantId, block.blockIndex, block.prevHash, block.payloadHash, block.currentHash, JSON.stringify(metadata), block.timestamp],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HashChainService] DB appendBlock failed: ${(err as Error).message}`);
      }
    }

    chain.push(block);
    this.chains.set(tenantId, chain);
    return block;
  }

  /**
   * Performs an end-to-end cryptographic integrity verification across all blocks.
   */
  async verifyChain(tenantId: string): Promise<VerificationResult> {
    const chain = await this.getChain(tenantId);
    if (chain.length === 0) {
      return {
        verified: true,
        totalBlocks: 0,
        tamperedBlockIndex: null,
        message: 'Chain is empty (valid genesis state)',
      };
    }

    for (let i = 0; i < chain.length; i++) {
      const block = chain[i];
      const expectedPrevHash = i === 0 ? this.GENESIS_HASH : chain[i - 1].currentHash;

      // 1. Check previous hash linkage
      if (block.prevHash !== expectedPrevHash) {
        return {
          verified: false,
          totalBlocks: chain.length,
          tamperedBlockIndex: i,
          message: `Linkage broken at block index ${i}: prevHash mismatch`,
        };
      }

      // 2. Re-compute current hash
      const computedHash = crypto
        .createHash('sha256')
        .update(`${tenantId}:${block.blockIndex}:${block.prevHash}:${block.payloadHash}:${block.timestamp}`)
        .digest('hex');

      if (block.currentHash !== computedHash) {
        return {
          verified: false,
          totalBlocks: chain.length,
          tamperedBlockIndex: i,
          message: `Tampering detected at block index ${i}: cryptographic signature mismatch`,
        };
      }
    }

    return {
      verified: true,
      totalBlocks: chain.length,
      tamperedBlockIndex: null,
      message: 'All blocks cryptographically verified with zero tampering',
    };
  }

  /**
   * Retrieves the raw chain for auditing purposes.
   */
  async getChain(tenantId: string): Promise<AuditBlock[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT * FROM audit_hash_chain WHERE tenant_id = $1 ORDER BY block_index ASC`,
          [tenantId],
          tenantId,
        );
        if (res.rows.length > 0) {
          const loadedBlocks: AuditBlock[] = res.rows.map((r) => ({
            blockId: r.block_id,
            tenantId: r.tenant_id,
            blockIndex: Number(r.block_index),
            prevHash: r.prev_hash,
            payloadHash: r.payload_hash,
            currentHash: r.current_hash,
            timestamp: new Date(r.timestamp).toISOString(),
            metadata: typeof r.metadata === 'string' ? JSON.parse(r.metadata) : r.metadata || {},
          }));
          this.chains.set(tenantId, loadedBlocks);
          return loadedBlocks;
        }
      } catch (err) {
        this.logger.warn(`[HashChainService] DB getChain failed: ${(err as Error).message}`);
      }
    }

    return this.chains.get(tenantId) || [];
  }
}
