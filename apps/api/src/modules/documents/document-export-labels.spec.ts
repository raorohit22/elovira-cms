/**
 * @fileoverview Verification Tests for Authoritative Backend Human-Readable Display Enrichment
 * @module modules/documents/document-export-labels.spec
 */

import { Test } from '@nestjs/testing';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { AuditService } from '../audit/audit.service';
import { AccessGovernanceService } from '../iam/services/access-governance.service';
import { CsvExporterService } from './engine/csv-exporter.service';
import { ExcelExporterService } from './engine/excel-exporter.service';
import { LayoutComposerService } from './engine/layout-composer.service';
import { PaperSizeService } from './engine/paper-size.service';
import { PdfGeneratorService } from './engine/pdf-generator.service';
import { PdfKitPdfAdapter } from './engine/pdfkit-pdf.adapter';
import { PlaywrightPdfAdapter } from './engine/playwright-pdf.adapter';
import { DocumentTypeRegistryService } from './registry/document-type-registry.service';
import { DocumentBrandingService } from './services/document-branding.service';
import { DocumentExportJobsService } from './services/document-export-jobs.service';

function makeMockDb(handler: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>) {
  const queryFn = jest.fn(handler);
  const clientMock = {
    query: queryFn,
    release: jest.fn(),
  };
  const poolMock = {
    query: queryFn,
    connect: jest.fn(async () => clientMock),
  };

  return {
    query: queryFn,
    queryRead: queryFn,
    getPool: jest.fn(() => poolMock),
    getPrimaryPool: jest.fn(() => poolMock),
    getReplicaPool: jest.fn(() => poolMock),
    transaction: jest.fn(async (cb: (client: typeof clientMock) => Promise<unknown>) => cb(clientMock)),
  };
}

describe('Backend Authoritative Display Label Enrichment', () => {
  const actorUser: AuthenticatedUser = {
    id: 'usr_superadmin_system',
    email: 'admin@elovira.dev',
    tenantId: 'system',
    roles: ['role_superadmin'],
    permissions: ['*'],
    isSuperAdmin: true,
  };

  it('enriches document activity logs with catalog documentTypeName and joined actorName', async () => {
    const mockDb = makeMockDb(async (sql: string) => {
      if (sql.includes('FROM document_activity_logs')) {
        return {
          rows: [
            {
              id: 'log_1',
              tenant_id: 'system',
              actor_id: 'usr_doc_1',
              actor_name: 'Dr. Marcus Smith',
              document_type: 'clinical_invoice',
              template_id: 'tpl_1',
              export_job_id: null,
              action: 'preview',
              format: 'html',
              row_count: 1,
              size_bytes: null,
              file_name: null,
              status: 'COMPLETED',
              error_message: null,
              metadata: {},
              created_at: new Date('2026-12-19T18:09:56.000Z'),
            },
          ],
        };
      }
      return { rows: [] };
    });

    const moduleRef = await Test.createTestingModule({
      providers: [
        DocumentExportJobsService,
        DocumentTypeRegistryService,
        DocumentBrandingService,
        PaperSizeService,
        LayoutComposerService,
        PlaywrightPdfAdapter,
        PdfKitPdfAdapter,
        PdfGeneratorService,
        ExcelExporterService,
        CsvExporterService,
        { provide: DatabaseService, useValue: mockDb },
      ],
    }).compile();

    const exportJobs = moduleRef.get(DocumentExportJobsService);
    const logs = await exportJobs.listActivityLogs('system', actorUser, 20);

    expect(logs).toHaveLength(1);
    expect(logs[0]?.documentType).toBe('clinical_invoice');
    expect(logs[0]?.documentTypeName).toBe('Clinic Tax Invoice');
    expect(logs[0]?.actorId).toBe('usr_doc_1');
    expect(logs[0]?.actorName).toBe('Dr. Marcus Smith');

    const single = await exportJobs.getActivityLog('system', 'log_1');
    expect(single?.documentTypeName).toBe('Clinic Tax Invoice');
    expect(single?.actorName).toBe('Dr. Marcus Smith');
  });

  it('enriches AuditService logs with actorName and actorEmail from joined users', async () => {
    const mockDb = makeMockDb(async (sql: string) => {
      if (sql.includes('FROM audit_logs')) {
        return {
          rows: [
            {
              id: 'aud_1',
              tenant_id: 'system',
              actor_id: 'usr_superadmin_system',
              actor_name: 'System SuperAdmin',
              actor_email: 'admin@elovira.dev',
              action: 'security:ip_blocked',
              resource_type: 'security_ip_rule',
              resource_id: 'rule_1',
              metadata: {},
              created_at: new Date('2026-12-19T12:00:00.000Z'),
            },
          ],
        };
      }
      return { rows: [] };
    });

    const audit = new AuditService(mockDb as unknown as DatabaseService);
    const logs = await audit.listLogs('system');

    expect(logs).toHaveLength(1);
    expect(logs[0]?.actorName).toBe('System SuperAdmin');
    expect(logs[0]?.actorEmail).toBe('admin@elovira.dev');
  });

  it('resolves subjectName, resourceName, actor_name, and target_user_name in AccessGovernanceService', async () => {
    const mockDb = makeMockDb(async (sql: string) => {
      if (sql.includes('FROM iam_resource_relationships')) {
        return {
          rows: [
            {
              id: 'rel_1',
              subject_type: 'PRACTITIONER',
              subject_id: 'usr_dr_smith',
              subject_name: 'Dr. Marcus Smith',
              relation: 'PRIMARY_DOCTOR',
              resource_type: 'PATIENT',
              resource_id: 'pat_carter',
              resource_name: 'John Carter (MRN-00412)',
              valid_until: null,
              is_active: true,
            },
          ],
        };
      }
      if (sql.includes('FROM iam_authorization_audit_logs')) {
        return {
          rows: [
            {
              id: 'authz_1',
              actor_id: 'usr_admin',
              actor_name: 'Org Administrator',
              target_user_id: 'usr_nurse',
              target_user_name: 'Nurse Sarah',
              target_user_email: 'nurse.sarah@elovira.dev',
              target_role_id: 'role_nurse',
              target_role_name: 'Nurse',
              event_type: 'OVERRIDE_GRANTED',
              decision: 'ALLOWED',
            },
          ],
        };
      }
      return { rows: [] };
    });

    const governance = new AccessGovernanceService(mockDb as never, {} as never);
    const rels = await governance.listRelationships('system');
    expect(rels[0]?.subjectName).toBe('Dr. Marcus Smith');
    expect(rels[0]?.resourceName).toBe('John Carter (MRN-00412)');

    const auditLogs = await governance.listAuditLogs('system', 20);
    expect(auditLogs[0]?.actor_name).toBe('Org Administrator');
    expect(auditLogs[0]?.target_user_name).toBe('Nurse Sarah');
    expect(auditLogs[0]?.target_role_name).toBe('Nurse');
  });
});
