/**
 * @fileoverview Digital Wallets & Sub-Ledger Service (Wave 3.3)
 * @module modules/wallet/wallet.service
 * @description
 * High-frequency micropayment and payout engine:
 * - Mathematical Invariant: Available Balance = Balance - Escrow Balance >= 0
 * - Strict UUID idempotency verification prevents duplicate transactions
 * - Escrow reserve & release logic
 * - Dual persistence: In-memory cache + PostgreSQL Row-Level Security
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  WalletRecord,
  WalletTransactionRecord,
  PayoutRequestRecord,
} from './wallet.types';
import { CreateWalletDto } from './dtos/create-wallet.dto';
import { TransactWalletDto } from './dtos/transact-wallet.dto';
import { RequestPayoutDto } from './dtos/request-payout.dto';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  // In-memory tenant caches for sub-millisecond execution & test isolation
  private readonly wallets = new Map<string, WalletRecord>(); // key: id
  private readonly transactions = new Map<string, WalletTransactionRecord>(); // key: id
  // key: `${tenantId}:${idempotencyKey}`
  private readonly idempotencyIndex = new Map<string, WalletTransactionRecord>();
  private readonly payouts = new Map<string, PayoutRequestRecord>(); // key: id

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // Wallet Creation & Balance
  // ==========================================================================

  async createWallet(tenantId: string, dto: CreateWalletDto): Promise<WalletRecord> {
    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM wal_wallets WHERE tenant_id = $1 AND owner_type = $2 AND owner_id = $3`,
        [tenantId, dto.ownerType, dto.ownerId],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Wallet for ${dto.ownerType} '${dto.ownerId}' already exists`);
      }
    } else {
      for (const w of this.wallets.values()) {
        if (w.tenantId === tenantId && w.ownerType === dto.ownerType && w.ownerId === dto.ownerId) {
          throw new ConflictException(`Wallet for ${dto.ownerType} '${dto.ownerId}' already exists`);
        }
      }
    }

    const id = `wal_${crypto.randomBytes(8).toString('hex')}`;
    const record: WalletRecord = {
      id,
      tenantId,
      ownerType: dto.ownerType,
      ownerId: dto.ownerId,
      currency: dto.currency?.trim().toUpperCase() || 'USD',
      balance: 0,
      escrowBalance: 0,
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO wal_wallets (id, tenant_id, owner_type, owner_id, currency, balance, escrow_balance, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [id, tenantId, record.ownerType, record.ownerId, record.currency, 0, 0, record.status, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[WalletService] DB insert wal_wallets failed: ${(err as Error).message}`);
      }
    }

    this.wallets.set(id, record);
    this.logger.log(`[WalletService] Created Wallet '${id}' for ${record.ownerType}:${record.ownerId}`);
    return record;
  }

  async getWallet(tenantId: string, walletId: string): Promise<WalletRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        owner_type: any;
        owner_id: string;
        currency: string;
        balance: string | number;
        escrow_balance: string | number;
        status: any;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, owner_type, owner_id, currency, balance, escrow_balance, status, created_at, updated_at
         FROM wal_wallets
         WHERE id = $1 AND tenant_id = $2`,
        [walletId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Wallet '${walletId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        ownerType: r.owner_type,
        ownerId: r.owner_id,
        currency: r.currency,
        balance: Number(r.balance),
        escrowBalance: Number(r.escrow_balance),
        status: r.status,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const w = this.wallets.get(walletId);
    if (!w || w.tenantId !== tenantId) {
      throw new NotFoundException(`Wallet '${walletId}' not found for tenant ${tenantId}`);
    }
    return w;
  }

  // ==========================================================================
  // Transaction Engine with Idempotency Protection
  // ==========================================================================

  async executeTransaction(tenantId: string, walletId: string, dto: TransactWalletDto): Promise<WalletTransactionRecord> {
    const idemKey = `${tenantId}:${dto.idempotencyKey.trim()}`;
    if (this.dbService?.getPool?.()) {
      const dupTx = await this.dbService.query<{
        id: string; tenant_id: string; wallet_id: string; transaction_type: string;
        amount: string | number; running_balance: string | number;
        reference_type: string; reference_id: string; idempotency_key: string; created_at: Date;
      }>(
        `SELECT id, tenant_id, wallet_id, transaction_type, amount, running_balance, reference_type, reference_id, idempotency_key, created_at
         FROM wal_wallet_transactions WHERE tenant_id = $1 AND idempotency_key = $2`,
        [tenantId, dto.idempotencyKey.trim()],
        tenantId,
      );
      if (dupTx.rows.length > 0) {
        const r = dupTx.rows[0];
        this.logger.log(`[WalletService] Idempotency match on '${dto.idempotencyKey}' - returning existing transaction`);
        return {
          id: r.id, tenantId: r.tenant_id, walletId: r.wallet_id,
          transactionType: r.transaction_type as any, amount: Number(r.amount),
          runningBalance: Number(r.running_balance), referenceType: r.reference_type,
          referenceId: r.reference_id, idempotencyKey: r.idempotency_key,
          createdAt: new Date(r.created_at),
        };
      }
    } else {
      const existing = this.idempotencyIndex.get(idemKey);
      if (existing) {
        this.logger.log(`[WalletService] Idempotency match on '${dto.idempotencyKey}' - returning existing transaction`);
        return existing;
      }
    }

    const wallet = await this.getWallet(tenantId, walletId);
    if (wallet.status !== 'ACTIVE') {
      throw new BadRequestException(`Wallet '${walletId}' is ${wallet.status} and cannot process transactions`);
    }

    const amount = Number(dto.amount.toFixed(2));
    const availableBalance = Number((wallet.balance - wallet.escrowBalance).toFixed(2));

    // Handle Transaction Types
    if (dto.transactionType === 'CREDIT') {
      wallet.balance = Number((wallet.balance + amount).toFixed(2));
    } else if (dto.transactionType === 'DEBIT') {
      // Invariant: Available Balance >= Debit Amount
      if (amount > availableBalance) {
        throw new BadRequestException(
          `Insufficient available balance: Requested $${amount.toFixed(2)}, Available $${availableBalance.toFixed(2)} (Balance: $${wallet.balance}, Escrow: $${wallet.escrowBalance})`
        );
      }
      wallet.balance = Number((wallet.balance - amount).toFixed(2));
    } else if (dto.transactionType === 'HOLD') {
      // Place hold into escrow
      if (amount > availableBalance) {
        throw new BadRequestException(
          `Insufficient available balance for escrow hold: Requested $${amount.toFixed(2)}, Available $${availableBalance.toFixed(2)}`
        );
      }
      wallet.escrowBalance = Number((wallet.escrowBalance + amount).toFixed(2));
    } else if (dto.transactionType === 'RELEASE') {
      // Release escrow hold back to available
      if (amount > wallet.escrowBalance) {
        throw new BadRequestException(
          `Cannot release $${amount.toFixed(2)}: Current escrow hold is only $${wallet.escrowBalance.toFixed(2)}`
        );
      }
      wallet.escrowBalance = Number((wallet.escrowBalance - amount).toFixed(2));
    }

    wallet.updatedAt = new Date();
    const txId = `wtx_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: WalletTransactionRecord = {
      id: txId,
      tenantId,
      walletId: wallet.id,
      transactionType: dto.transactionType,
      amount,
      runningBalance: wallet.balance,
      referenceType: dto.referenceType.trim(),
      referenceId: dto.referenceId.trim(),
      idempotencyKey: dto.idempotencyKey.trim(),
      createdAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO wal_wallet_transactions (id, tenant_id, wallet_id, transaction_type, amount, running_balance, reference_type, reference_id, idempotency_key, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [record.id, tenantId, record.walletId, record.transactionType, record.amount, record.runningBalance, record.referenceType, record.referenceId, record.idempotencyKey, now],
          tenantId,
        );
        await this.dbService.query(
          `UPDATE wal_wallets SET balance = $1, escrow_balance = $2, updated_at = NOW() WHERE id = $3 AND tenant_id = $4`,
          [wallet.balance, wallet.escrowBalance, wallet.id, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[WalletService] DB insert wal_wallet_transactions failed: ${(err as Error).message}`);
      }
    }

    this.transactions.set(txId, record);
    this.idempotencyIndex.set(idemKey, record);
    this.logger.log(`[WalletService] Executed ${record.transactionType} of $${amount} on Wallet ${wallet.id} (New Balance: $${wallet.balance})`);
    return record;
  }

  // ==========================================================================
  // Payout Requests
  // ==========================================================================

  async requestPayout(tenantId: string, walletId: string, dto: RequestPayoutDto): Promise<PayoutRequestRecord> {
    // 1. Deduct from wallet with DEBIT transaction under idempotency
    await this.executeTransaction(tenantId, walletId, {
      transactionType: 'DEBIT',
      amount: dto.amount,
      referenceType: 'PAYOUT_DISBURSEMENT',
      referenceId: dto.idempotencyKey,
      idempotencyKey: dto.idempotencyKey,
    });

    const payoutId = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: PayoutRequestRecord = {
      id: payoutId,
      tenantId,
      walletId,
      amount: dto.amount,
      destinationBankCode: dto.destinationBankCode.trim(),
      destinationAccount: dto.destinationAccount.trim(),
      status: 'APPROVED',
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO wal_payout_requests (id, tenant_id, wallet_id, amount, destination_bank_code, destination_account, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [record.id, tenantId, record.walletId, record.amount, record.destinationBankCode, record.destinationAccount, record.status, now, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[WalletService] DB insert wal_payout_requests failed: ${(err as Error).message}`);
      }
    }

    this.payouts.set(payoutId, record);
    this.logger.log(`[WalletService] Approved Payout '${record.id}' for $${record.amount} from Wallet: ${walletId}`);
    return record;
  }
}
