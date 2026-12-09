/**
 * @fileoverview Phase 2 Encryption, Multipart Upload, IDOR & Physical pg_dump Restore E2E Suite
 * @module test/phase2-encryption-uploads-backup.e2e-spec
 */

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';
import { DatabaseService } from '../src/infrastructure/database/database.service';
import { SettingsService } from '../src/modules/settings/settings.service';

describe('Phase 2: KMS Envelope Encryption, Multipart Uploads & Physical Backups E2E', () => {
  let app: INestApplication;
  let adminToken: string;
  let doctorToken: string;
  let patientToken: string;
  let dbService: DatabaseService;
  let settingsService: SettingsService;

  const login = async (email: string) => {
    const res = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email, password: 'Admin123!' })
      .expect(200);
    return res.body.data.token as string;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();

    dbService = app.get(DatabaseService);
    settingsService = app.get(SettingsService);
    adminToken = await login('admin@elovira.dev');
    doctorToken = await login('dr.smith@elovira.dev');
    patientToken = await login('patient@elovira.dev');
  }, 45000);

  afterAll(async () => {
    if (app) await app.close();
  });

  it('encrypts secrets in system_settings, redacts external API reads, and decrypts internally', async () => {
    const settingKey = `phase2.secret.${Date.now()}`;
    const secretPayload = { apiKey: 'sk_live_phase2_super_secret_987654' };

    const postRes = await request(app.getHttpServer())
      .post('/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ key: settingKey, value: secretPayload, isEncrypted: true })
      .expect(201);
    expect(postRes.body.data.value).toBe('••••••••');
    expect(postRes.body.data.isEncrypted).toBe(true);

    const getRes = await request(app.getHttpServer())
      .get(`/settings/${settingKey}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(getRes.body.data).toBe('••••••••');

    // Verify database column stores wrapped ciphertext rather than plaintext secret.
    const rawDb = await dbService.query<{ value: unknown }>(
      `SELECT value FROM system_settings WHERE tenant_id = 'system' AND key = $1`,
      [settingKey],
      'system',
    );
    expect(String(rawDb.rows[0]?.value)).toContain('__ELV_ENC_V1__:');
    expect(String(rawDb.rows[0]?.value)).not.toContain('sk_live_phase2_super_secret');

    const decrypted = await settingsService.getDecryptedSetting(settingKey, 'system');
    expect(decrypted).toEqual(secretPayload);

    const keyCheck = await dbService.query<{ count: string }>(
      `SELECT COUNT(*) FROM his_encryption_keys WHERE tenant_id = 'system' AND status = 'ACTIVE'`,
      [],
      'system',
    );
    expect(Number(keyCheck.rows[0]?.count || '0')).toBeGreaterThanOrEqual(1);
  });

  it('rejects disguised PE executables, encrypts PDF uploads at rest, and closes patient document IDOR', async () => {
    const disguisedExe = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]);
    await request(app.getHttpServer())
      .post('/clinic/patients/pat_eleanor_vance/documents')
      .set('Authorization', `Bearer ${doctorToken}`)
      .attach('file', disguisedExe, { filename: 'trojan.pdf', contentType: 'application/pdf' })
      .field('documentName', 'trojan.pdf')
      .field('documentCategory', 'LAB_SCAN')
      .expect(400);

    const pdfBytes = Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Title (Phase 2 Encrypted Lab Report) >>\nendobj\n%%EOF`);
    const expectedSha = crypto.createHash('sha256').update(pdfBytes).digest('hex');

    const uploadRes = await request(app.getHttpServer())
      .post('/clinic/patients/pat_eleanor_vance/documents')
      .set('Authorization', `Bearer ${doctorToken}`)
      .attach('file', pdfBytes, { filename: 'lipid_phase2.pdf', contentType: 'application/pdf' })
      .field('documentName', 'lipid_phase2.pdf')
      .field('documentCategory', 'LAB_SCAN')
      .expect(201);

    const docId = uploadRes.body.data.id as string;
    const fileId = uploadRes.body.data.filePath as string;
    expect(fileId.startsWith('file_')).toBe(true);

    // Physical file on disk must be encrypted (ciphertext cannot contain plaintext PDF header).
    const fileRow = await dbService.query<{ storage_path: string }>(
      `SELECT storage_path FROM file_records WHERE id = $1`,
      [fileId],
      'system',
    );
    const diskPath = fileRow.rows[0]?.storage_path;
    expect(diskPath && fs.existsSync(diskPath)).toBe(true);
    const diskBuffer = fs.readFileSync(diskPath);
    expect(diskBuffer.subarray(0, 4).toString('ascii')).toBe('ELV1');
    expect(diskBuffer.includes(Buffer.from('Phase 2 Encrypted Lab Report'))).toBe(false);

    // Patient owns pat_eleanor_vance -> authorized to download own decrypted PDF.
    const ownDownload = await request(app.getHttpServer())
      .get(`/clinic/patients/pat_eleanor_vance/documents/${docId}/content`)
      .set('Authorization', `Bearer ${patientToken}`)
      .buffer(true)
      .parse((res, cb) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);
    const downloadedSha = crypto.createHash('sha256').update(ownDownload.body as Buffer).digest('hex');
    expect(downloadedSha).toBe(expectedSha);

    // IDOR enforcement: patient cannot view another patient's docs or clinic-wide doc list.
    await request(app.getHttpServer())
      .get('/clinic/patients/pat_james_wilson/documents')
      .set('Authorization', `Bearer ${patientToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/clinic/documents')
      .set('Authorization', `Bearer ${patientToken}`)
      .expect(403);
  });

  it('creates genuine >10KB encrypted pg_dump snapshot, streams SQL download, and restores into scratch DB', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/backup/snapshots')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Phase2 Physical E2E Dump', type: 'full', encrypt: true })
      .expect(201);

    const snap = createRes.body.data;
    expect(snap.sizeBytes).toBeGreaterThan(10240);
    expect(snap.metadata.isPhysicalDump).toBe(true);
    expect(snap.metadata.isEncrypted).toBe(true);

    const downloadRes = await request(app.getHttpServer())
      .get(`/backup/snapshots/${snap.id}/download`)
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse((res, cb) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);
    const sqlText = (downloadRes.body as Buffer).toString('utf8');
    expect(sqlText).toContain('PostgreSQL database dump');

    const restoreRes = await request(app.getHttpServer())
      .post(`/backup/snapshots/${snap.id}/simulate-restore`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ forceLiveDrill: true })
      .expect(201);

    expect(restoreRes.body.data.verified).toBe(true);
    expect(restoreRes.body.data.tablesRestored).toBeGreaterThan(50);

    await request(app.getHttpServer())
      .delete(`/backup/snapshots/${snap.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  }, 60000);
});
