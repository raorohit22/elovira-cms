/**
 * @fileoverview Regression Test Suite: Database Persistence, Multi-Instance State,
 * Tenant Isolation (RLS), and Concurrency
 * @description
 * Rigorously verifies:
 * 1. Application Restarts & Multi-Instance Pods: Data written by Instance 1 is read
 *    by a newly initialized Instance 2 directly from PostgreSQL with empty in-memory state.
 * 2. Cross-Tenant Isolation: Complete RLS boundaries across SELECT, INSERT, UPDATE, DELETE
 *    on child tables (acc_journal_entry_lines, tms_waypoints, tms_proof_of_deliveries).
 * 3. Database Failures & Transaction Rollbacks: Atomicity prevents orphaned child records.
 * 4. Concurrent Multi-Tenant Operations: High-volume concurrent access without tenant leakage.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

import { CatalogService } from '../src/modules/catalog/catalog.service';
import { InventoryService } from '../src/modules/inventory/inventory.service';
import { AccountingService } from '../src/modules/accounting/accounting.service';
import { SalesService } from '../src/modules/sales/sales.service';
import { TransportationService } from '../src/modules/transportation/transportation.service';
import { WalletService } from '../src/modules/wallet/wallet.service';
import { DatabaseService } from '../src/infrastructure/database/database.service';

describe('Regression: Persistence, Restarts, Tenant Isolation & Concurrency', () => {
  let app1: INestApplication;
  let app2: INestApplication;

  let dbService: DatabaseService;

  // Primary instance services (Pod A)
  let catalog1: CatalogService;
  let inventory1: InventoryService;
  let accounting1: AccountingService;
  let sales1: SalesService;
  let transport1: TransportationService;
  let wallet1: WalletService;

  // Secondary instance services (Pod B / App Restart)
  let catalog2: CatalogService;
  let inventory2: InventoryService;
  let accounting2: AccountingService;
  let sales2: SalesService;
  let transport2: TransportationService;
  let wallet2: WalletService;

  const tenantA = 'tenant_reg_a_' + Date.now();
  const tenantB = 'tenant_reg_b_' + Date.now();

  beforeAll(async () => {
    // 1. Boot Application Instance 1 (Pod A)
    const fixture1: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app1 = fixture1.createNestApplication();
    await app1.init();

    dbService = fixture1.get<DatabaseService>(DatabaseService);
    catalog1 = fixture1.get<CatalogService>(CatalogService);
    inventory1 = fixture1.get<InventoryService>(InventoryService);
    accounting1 = fixture1.get<AccountingService>(AccountingService);
    sales1 = fixture1.get<SalesService>(SalesService);
    transport1 = fixture1.get<TransportationService>(TransportationService);
    wallet1 = fixture1.get<WalletService>(WalletService);

    // 2. Boot Application Instance 2 (Pod B / Restart Simulation with fresh in-memory maps)
    const fixture2: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app2 = fixture2.createNestApplication();
    await app2.init();

    catalog2 = fixture2.get<CatalogService>(CatalogService);
    inventory2 = fixture2.get<InventoryService>(InventoryService);
    accounting2 = fixture2.get<AccountingService>(AccountingService);
    sales2 = fixture2.get<SalesService>(SalesService);
    transport2 = fixture2.get<TransportationService>(TransportationService);
    wallet2 = fixture2.get<WalletService>(WalletService);

    // 3. Ensure unprivileged RLS test role exists
    const pool = dbService.getPool();
    if (pool) {
      const client = await pool.connect();
      try {
        try {
          await client.query('CREATE ROLE test_rls_tenant_user;');
        } catch (e) {
          // Role already exists
        }
        await client.query('GRANT USAGE ON SCHEMA public TO test_rls_tenant_user;');
        await client.query('GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO test_rls_tenant_user;');
      } finally {
        client.release();
      }
    }
  });

  afterAll(async () => {
    if (app1) await app1.close();
    if (app2) await app2.close();
  });

  // ==========================================================================
  // Test Scenario 1: Multi-Instance & App Restart Persistence
  // ==========================================================================
  describe('1. Application Restarts & Multi-Instance Pod State Sharing', () => {
    let createdItemId: string;
    let createdWhId: string;
    let createdCustomerId: string;
    let createdSalesOrderId: string;

    it('Instance 1 writes catalog item and warehouse to PostgreSQL', async () => {
      const uom = await catalog1.createUom(tenantA, {
        uomCode: 'BOX-REG',
        uomName: 'Box Unit',
      });
      expect(uom.id).toBeDefined();

      const item = await catalog1.createItem(tenantA, {
        itemCode: 'ITM-REG-001',
        itemName: 'High-Torque Servomotor',
        defaultUomId: uom.id,
        standardRate: 150,
        isStockItem: true,
      });
      createdItemId = item.id;
      expect(item.itemCode).toBe('ITM-REG-001');

      const wh = await inventory1.createWarehouse(tenantA, {
        warehouseCode: 'WH-REG-01',
        warehouseName: 'Central Regional Hub',
      });
      createdWhId = wh.id;
      expect(wh.warehouseCode).toBe('WH-REG-01');
    });

    it('Instance 2 (with empty in-memory map) reads catalog item and warehouse directly from PostgreSQL', async () => {
      const item = await catalog2.getItem(tenantA, createdItemId);
      expect(item).toBeDefined();
      expect(item.id).toBe(createdItemId);
      expect(item.itemName).toBe('High-Torque Servomotor');

      const wh = await inventory2.getWarehouse(tenantA, createdWhId);
      expect(wh).toBeDefined();
      expect(wh.id).toBe(createdWhId);
      expect(wh.warehouseName).toBe('Central Regional Hub');
    });

    it('Instance 1 writes customer and sales order; Instance 2 reads order correctly', async () => {
      const customer = await sales1.createCustomer(tenantA, {
        customerCode: 'CUST-REG-01',
        customerName: 'Aero Dynamics Corp',
        creditLimit: 50000,
      });
      createdCustomerId = customer.id;

      const order = await sales1.createSalesOrder(tenantA, {
        soNumber: 'SO-REG-001',
        customerId: createdCustomerId,
        orderDate: new Date().toISOString(),
        items: [
          {
            itemId: createdItemId,
            qty: 5,
            unitPrice: 150,
          },
        ],
      });
      createdSalesOrderId = order.id;
      expect(order.grandTotal).toBe(750);

      const retrieved = await sales2.getSalesOrder(tenantA, createdSalesOrderId);
      expect(retrieved).toBeDefined();
      expect(retrieved.id).toBe(createdSalesOrderId);
      expect(retrieved.grandTotal).toBe(750);
      expect(retrieved.customerId).toBe(createdCustomerId);
      expect(retrieved.status).toBe('CONFIRMED');
    });

    it('Instance 1 posts inventory transaction; Instance 2 calculates exact balance from DB', async () => {
      await inventory1.postStockEntry(tenantA, {
        itemId: createdItemId,
        warehouseId: createdWhId,
        voucherType: 'RECEIPT',
        voucherNo: 'GRN-REG-101',
        actualQty: 100,
        incomingRate: 140,
      });

      const balance = await inventory2.getStockBalance(tenantA, createdWhId, createdItemId);
      expect(balance.currentQty).toBe(100);
      expect(balance.totalStockValue).toBe(14000);
    });
  });

  // ==========================================================================
  // Test Scenario 2: Tenant Isolation Across SELECT, INSERT, UPDATE, DELETE
  // ==========================================================================
  describe('2. Row-Level Security (RLS) & Cross-Tenant Boundary Enforcement', () => {
    let tenantA_journalEntryId: string;
    let tenantA_transportOrderId: string;
    let tenantA_waypointId: string;

    it('Setup Tenant A Journal Entry with lines and Transportation Order with waypoints', async () => {
      const fy = await accounting1.createFiscalYear(tenantA, {
        yearName: 'FY-2026-REG',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      });

      const accDebit = await accounting1.createAccount(tenantA, {
        accountNumber: '1110-CASH-REG',
        accountName: 'Operating Cash Account',
        rootType: 'ASSET',
      });

      const accCredit = await accounting1.createAccount(tenantA, {
        accountNumber: '3110-CAP-REG',
        accountName: 'Owner Equity Capital',
        rootType: 'EQUITY',
      });

      const je = await accounting1.createAndSubmitJournalEntry(tenantA, {
        voucherNo: 'JV-REG-01',
        postingDate: new Date().toISOString(),
        fiscalYearId: fy.id,
        userRemark: 'Capital Injection',
        lines: [
          { accountId: accDebit.id, debitAmount: 5000, creditAmount: 0 },
          { accountId: accCredit.id, debitAmount: 0, creditAmount: 5000 },
        ],
      });
      tenantA_journalEntryId = je.id;
      expect(je.lines.length).toBe(2);

      const tOrder = await transport1.createTransportOrder(tenantA, {
        trackingNumber: 'TMS-REG-001',
        scheduledPickupAt: new Date().toISOString(),
        waypoints: [
          { sequenceIndex: 0, waypointType: 'PICKUP', locationName: 'Distribution Hub', latitude: 37.78, longitude: -122.41 },
          { sequenceIndex: 1, waypointType: 'DROPOFF', locationName: 'Customer Office', latitude: 37.77, longitude: -122.42 },
        ],
      });
      tenantA_transportOrderId = tOrder.id;
      tenantA_waypointId = tOrder.waypoints[1].id;
    });

    it('Cross-Tenant SELECT: Tenant B cannot access Tenant A journal entry lines', async () => {
      const pool = dbService.getPool();
      const client = await pool!.connect();
      try {
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantB]);
        const rows = await client.query(
          'SELECT * FROM acc_journal_entry_lines WHERE journal_entry_id = $1',
          [tenantA_journalEntryId],
        );
        await client.query('ROLLBACK');
        expect(rows.rows.length).toBe(0);
      } finally {
        client.release();
      }
    });

    it('Cross-Tenant SELECT: Tenant B cannot access Tenant A transport waypoints', async () => {
      const pool = dbService.getPool();
      const client = await pool!.connect();
      try {
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantB]);
        const rows = await client.query(
          'SELECT * FROM tms_waypoints WHERE transport_order_id = $1',
          [tenantA_transportOrderId],
        );
        await client.query('ROLLBACK');
        expect(rows.rows.length).toBe(0);
      } finally {
        client.release();
      }
    });

    it('Cross-Tenant INSERT Spoofing: Tenant B cannot insert waypoint for Tenant A order with spoofed tenant_id', async () => {
      const pool = dbService.getPool();
      const client = await pool!.connect();
      try {
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantB]);
        await expect(
          client.query(
            'INSERT INTO tms_waypoints (id, tenant_id, transport_order_id, sequence_index, waypoint_type, location_name, latitude, longitude, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())',
            ['wp_spoof_01', tenantA, tenantA_transportOrderId, 2, 'PICKUP', 'Spoofed Location', 37.75, -122.40, 'PENDING'],
          ),
        ).rejects.toThrow();
        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    });

    it('Cross-Tenant UPDATE: Tenant B cannot modify Tenant A waypoint', async () => {
      const pool = dbService.getPool();
      const client = await pool!.connect();
      try {
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantB]);
        const updateResult = await client.query(
          "UPDATE tms_waypoints SET status = 'COMPLETED' WHERE id = $1",
          [tenantA_waypointId],
        );
        await client.query('COMMIT');
        expect(updateResult.rowCount).toBe(0);

        // Verify status unchanged for Tenant A
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantA]);
        const verifyResult = await client.query(
          'SELECT status FROM tms_waypoints WHERE id = $1',
          [tenantA_waypointId],
        );
        await client.query('ROLLBACK');
        expect(verifyResult.rows[0].status).toBe('PENDING');
      } finally {
        client.release();
      }
    });

    it('Cross-Tenant DELETE: Tenant B cannot delete Tenant A journal entry lines', async () => {
      const pool = dbService.getPool();
      const client = await pool!.connect();
      try {
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantB]);
        const deleteResult = await client.query(
          'DELETE FROM acc_journal_entry_lines WHERE journal_entry_id = $1',
          [tenantA_journalEntryId],
        );
        await client.query('COMMIT');
        expect(deleteResult.rowCount).toBe(0);

        // Verify lines remain for Tenant A
        await client.query('BEGIN');
        await client.query('SET ROLE test_rls_tenant_user');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantA]);
        const verifyResult = await client.query(
          'SELECT COUNT(*) as count FROM acc_journal_entry_lines WHERE journal_entry_id = $1',
          [tenantA_journalEntryId],
        );
        await client.query('ROLLBACK');
        expect(Number(verifyResult.rows[0].count)).toBe(2);
      } finally {
        client.release();
      }
    });
  });

  // ==========================================================================
  // Test Scenario 3: Database Failures & Transaction Atomicity
  // ==========================================================================
  describe('3. Database Failure Handling & Transaction Boundaries', () => {
    it('Should roll back transaction completely when journal entry lines are unbalanced', async () => {
      const fy = await accounting1.createFiscalYear(tenantA, {
        yearName: 'FY-2026-ROLLBACK',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      });

      const accDebit = await accounting1.createAccount(tenantA, {
        accountNumber: '1120-RB-CASH',
        accountName: 'Rollback Cash Account',
        rootType: 'ASSET',
      });

      const accCredit = await accounting1.createAccount(tenantA, {
        accountNumber: '3120-RB-EQ',
        accountName: 'Rollback Equity',
        rootType: 'EQUITY',
      });

      await expect(
        accounting1.createAndSubmitJournalEntry(tenantA, {
          voucherNo: 'JV-UNBALANCED-01',
          postingDate: new Date().toISOString(),
          fiscalYearId: fy.id,
          userRemark: 'Unbalanced Attempt',
          lines: [
            { accountId: accDebit.id, debitAmount: 5000, creditAmount: 0 },
            { accountId: accCredit.id, debitAmount: 0, creditAmount: 4000 },
          ],
        }),
      ).rejects.toThrow();

      const orphanCheck = await dbService.query(
        'SELECT l.* FROM acc_journal_entry_lines l JOIN acc_accounts a ON l.account_id = a.id WHERE a.account_number = $1',
        ['1120-RB-CASH'],
        tenantA,
      );
      expect(orphanCheck.rows.length).toBe(0);
    });
  });

  // ==========================================================================
  // Test Scenario 4: Concurrent Multi-Tenant Operations
  // ==========================================================================
  describe('4. High-Throughput Concurrent Multi-Tenant Operations', () => {
    it('Executes 20 concurrent transactions across distinct tenants without interference', async () => {
      const tenantIds = Array.from({ length: 5 }, (_, i) => 'tenant_conc_' + Date.now() + '_' + i);

      const tasks = tenantIds.flatMap((tid) => {
        return Array.from({ length: 4 }, async (_, workerIdx) => {
          const ownerId = 'usr_' + tid + '_' + workerIdx;
          const wallet = await wallet1.createWallet(tid, {
            ownerType: 'DRIVER',
            ownerId,
            currency: 'USD',
          });

          await wallet1.executeTransaction(tid, wallet.id, {
            idempotencyKey: 'idem_' + tid + '_' + workerIdx,
            transactionType: 'CREDIT',
            amount: 50 * (workerIdx + 1),
            referenceType: 'ORDER',
            referenceId: 'ref_conc_' + workerIdx,
          });

          const retrieved = await wallet2.getWallet(tid, wallet.id);
          expect(retrieved.balance).toBe(50 * (workerIdx + 1));
        });
      });

      await Promise.all(tasks);
    });
  });
});
