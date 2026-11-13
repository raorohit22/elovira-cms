import { Test, TestingModule } from '@nestjs/testing';
import { WalletService } from './wallet.service';
import { BadRequestException } from '@nestjs/common';

describe('WalletService (Wave 3.3 - Digital Wallets & Micropayments)', () => {
  let service: WalletService;
  const tenantId = 'tenant_wal_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletService],
    }).compile();

    service = module.get<WalletService>(WalletService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Wallet Balances, Escrow Holds & Idempotency', () => {
    it('should credit wallet, enforce available balance under escrow, and respect idempotency', async () => {
      // 1. Create Driver Wallet
      const wallet = await service.createWallet(tenantId, {
        ownerType: 'DRIVER',
        ownerId: 'drv_courier_01',
      });

      expect(wallet.balance).toBe(0);

      // 2. Credit $100.00
      const creditTx = await service.executeTransaction(tenantId, wallet.id, {
        transactionType: 'CREDIT',
        amount: 100.0,
        referenceType: 'DELIVERY_EARNING',
        referenceId: 'DEL-991',
        idempotencyKey: 'IDEM-CREDIT-1',
      });

      expect(creditTx.runningBalance).toBe(100.0);

      // 3. Test Idempotency: Re-executing with same idempotency key returns existing without adding $100
      const duplicateTx = await service.executeTransaction(tenantId, wallet.id, {
        transactionType: 'CREDIT',
        amount: 100.0,
        referenceType: 'DELIVERY_EARNING',
        referenceId: 'DEL-991',
        idempotencyKey: 'IDEM-CREDIT-1',
      });

      expect(duplicateTx.id).toBe(creditTx.id);
      const afterIdemWallet = await service.getWallet(tenantId, wallet.id);
      expect(afterIdemWallet.balance).toBe(100.0);

      // 4. Place $40.00 Escrow Hold
      await service.executeTransaction(tenantId, wallet.id, {
        transactionType: 'HOLD',
        amount: 40.0,
        referenceType: 'CASH_COLLECTION_HOLD',
        referenceId: 'HOLD-1',
        idempotencyKey: 'IDEM-HOLD-1',
      });

      // Total balance = 100.0, Escrow = 40.0, Available = 60.0
      // 5. Test Available Balance Invariant: Attempting to debit $70.00 must fail!
      await expect(
        service.executeTransaction(tenantId, wallet.id, {
          transactionType: 'DEBIT',
          amount: 70.0,
          referenceType: 'WITHDRAWAL',
          referenceId: 'WTH-1',
          idempotencyKey: 'IDEM-DEBIT-FAIL',
        }),
      ).rejects.toThrow(BadRequestException);

      // 6. Request valid payout of $50.00 (within $60 available)
      const payout = await service.requestPayout(tenantId, wallet.id, {
        amount: 50.0,
        destinationBankCode: 'CHASE',
        destinationAccount: 'ACCT-99281',
        idempotencyKey: 'IDEM-PAYOUT-1',
      });

      expect(payout.status).toBe('APPROVED');
      const finalWallet = await service.getWallet(tenantId, wallet.id);
      expect(finalWallet.balance).toBe(50.0); // 100 - 50 = 50
    });
  });
});
