/**
 * @fileoverview Domain Types & Interfaces for Digital Wallets & Micropayments (Wave 3.3)
 * @module modules/wallet/wallet.types
 * @description
 * High-velocity driver and vendor micropayments sub-ledger inspired by Fleetbase Ledger:
 * - Sub-millisecond available balance calculations
 * - Strict UUID idempotency protection against double-spends
 * - Escrow holds and automated payout disbursement
 */

export type WalletOwnerType = 'DRIVER' | 'VENDOR' | 'CUSTOMER';
export type WalletTransactionType = 'CREDIT' | 'DEBIT' | 'HOLD' | 'RELEASE';
export type PayoutStatus = 'PENDING' | 'APPROVED' | 'PROCESSED' | 'FAILED';

export interface WalletRecord {
  id: string;
  tenantId: string;
  ownerType: WalletOwnerType;
  ownerId: string;
  currency: string;
  balance: number;
  escrowBalance: number;
  status: 'ACTIVE' | 'FROZEN';
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletTransactionRecord {
  id: string;
  tenantId: string;
  walletId: string;
  transactionType: WalletTransactionType;
  amount: number;
  runningBalance: number;
  referenceType: string;
  referenceId: string;
  idempotencyKey: string;
  createdAt: Date;
}

export interface PayoutRequestRecord {
  id: string;
  tenantId: string;
  walletId: string;
  amount: number;
  destinationBankCode: string;
  destinationAccount: string;
  status: PayoutStatus;
  createdAt: Date;
  updatedAt: Date;
}
