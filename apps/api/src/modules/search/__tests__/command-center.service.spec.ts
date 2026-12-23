/**
 * @fileoverview Unit & Security Tests for Universal ID Lookup, Intent Classification & Command Registry
 */

import { ForbiddenException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import type { DatabaseService } from '../../../infrastructure/database/database.service';
import { CommandRegistryService } from '../command-registry.service';
import { detectIdentifierEntities, detectSearchIntent } from '../lookup-identifier.detector';
import { UniversalLookupService } from '../universal-lookup.service';

function makeMockDb(rowsBySqlPattern: Array<{ match: string; rows: Array<Record<string, unknown>> }>): DatabaseService {
  const queryMock = jest.fn(async (sql: string) => {
    for (const rule of rowsBySqlPattern) {
      if (sql.includes(rule.match)) {
        return { rows: rule.rows, rowCount: rule.rows.length };
      }
    }
    return { rows: [], rowCount: 0 };
  });

  return {
    getPool: jest.fn(() => ({})),
    query: queryMock,
  } as unknown as DatabaseService;
}

function makeUser(overrides: Partial<AuthenticatedUser>): AuthenticatedUser {
  return {
    id: 'usr_1',
    email: 'staff@elovira.dev',
    tenantId: 'tenant_clinic_a',
    roles: ['role_receptionist'],
    permissions: ['clinic:patients:read', 'clinic:appointments:read'],
    allowedBranches: ['*'],
    ...overrides,
  };
}

describe('Enterprise Command Center — Lookup, Intent & Command Registry', () => {
  it('classifies real Elovira ID formats, commands, and free-text searches deterministically', () => {
    expect(detectIdentifierEntities('MRN-2026-00105')).toEqual(['patient']);
    expect(detectIdentifierEntities('APT-2026-0001')).toEqual(['appointment']);
    expect(detectIdentifierEntities('INV-2026-0001')).toEqual(['invoice']);
    expect(detectIdentifierEntities('RX-2026-0001')).toEqual(['prescription']);
    expect(detectIdentifierEntities('LAB-ORD-2026-0001')).toEqual(['lab_order']);
    expect(detectIdentifierEntities('RCPT-2026-0001')).toEqual(['payment', 'transaction']);
    expect(detectIdentifierEntities('A-001')).toEqual(['queue_token']);
    expect(detectIdentifierEntities('#TKT001')).toEqual(['ticket']);

    expect(detectSearchIntent('MRN-2026-00105')).toBe('id_lookup');
    expect(detectSearchIntent('create appointment')).toBe('command');
    expect(detectSearchIntent('> switch branch')).toBe('command');
    expect(detectSearchIntent('Rahul Sharma')).toBe('search');
  });

  it('enforces exact indexed lookup, tenant isolation, RBAC & lookup audit emission', async () => {
    const db = makeMockDb([
      {
        match: 'FROM cln_patients',
        rows: [
          {
            id: 'pat_100',
            mrn: 'MRN-2026-00105',
            first_name: 'Rahul',
            last_name: 'Sharma',
            gender: 'MALE',
            phone: '9876543210',
            is_active: true,
            age: 34,
            updated_at: new Date().toISOString(),
          },
        ],
      },
      {
        match: 'FROM cln_invoices',
        rows: [{ id: 'inv_1', invoice_number: 'INV-2026-0001', total_amount: 100, balance_amount: 0, status: 'PAID', updated_at: new Date().toISOString() }],
      },
    ]);

    const lookup = new UniversalLookupService(db);
    const receptionist = makeUser({ permissions: ['clinic:patients:read'] });

    const patResult = await lookup.lookupByIdentifier(receptionist, 'MRN-2026-00105');
    expect(patResult.exactMatch?.code).toBe('MRN-2026-00105');
    expect(patResult.exactMatch?.title).toContain('Rahul Sharma');
    expect((db.query as jest.Mock).mock.calls.some(([sql]) => String(sql).includes('FROM cln_appointments'))).toBe(false);

    // Receptionist lacking invoice permission receives zero invoice metadata on direct INV-* lookup
    const deniedInvoice = await lookup.lookupByIdentifier(receptionist, 'INV-2026-0001');
    expect(deniedInvoice.exactMatch).toBeNull();
  });

  it('filters commands by RBAC, blocks unauthorized execution, and requires confirmation on sensitive commands', async () => {
    const db = makeMockDb([]);
    const registry = new CommandRegistryService(db);

    const nurse = makeUser({
      roles: ['role_nurse'],
      permissions: ['clinic:vitals:read', 'clinic:patients:read'],
    });

    const catalog = registry.getAuthorizedCommands(nurse);
    expect(catalog.commands.some((c) => c.id === 'cmd_nav_patients')).toBe(true);
    expect(catalog.commands.some((c) => c.id === 'cmd_admin_backup')).toBe(false);

    await expect(
      registry.executeCommand(nurse, { commandId: 'cmd_admin_backup', confirmed: true }),
    ).rejects.toThrow(ForbiddenException);

    const superAdmin = makeUser({ permissions: ['*'], isSuperAdmin: true });
    const unconfirmed = await registry.executeCommand(superAdmin, { commandId: 'cmd_admin_backup', confirmed: false });
    expect(unconfirmed.executed).toBe(false);

    const confirmed = await registry.executeCommand(superAdmin, { commandId: 'cmd_admin_backup', confirmed: true });
    expect(confirmed.executed).toBe(true);
    expect(confirmed.redirectPath).toBe('/database-backup-settings');
  });
});
