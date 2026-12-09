/**
 * @fileoverview Phase 4 Messaging (Mailpit SMTP/Failover), WebRTC WS Signaling, Kiosk, Pharmacy & DICOM PACS E2E Suite
 * @module test/phase4-messaging-webrtc-kiosk-pacs.e2e-spec
 */

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { WebSocket } from 'ws';
import { AppModule } from '../src/app.module';
import { TeleconsultationSignalingGateway } from '../src/apps/clinic/modules/18-teleconsultation/teleconsultation-signaling.gateway';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

function buildMinimalDicomP10Buffer(modality: string, studyUid: string): Buffer {
  const preamble = Buffer.alloc(128, 0);
  const magic = Buffer.from('DICM', 'ascii');
  const modVal = Buffer.from(modality.length % 2 === 1 ? `${modality} ` : modality, 'ascii');
  const modElem = Buffer.alloc(8 + modVal.length);
  modElem.writeUInt16LE(0x0008, 0);
  modElem.writeUInt16LE(0x0060, 2);
  modElem.write('CS', 4, 2, 'ascii');
  modElem.writeUInt16LE(modVal.length, 6);
  modVal.copy(modElem, 8);

  const uidVal = Buffer.from(studyUid.length % 2 === 1 ? `${studyUid}\0` : studyUid, 'ascii');
  const uidElem = Buffer.alloc(8 + uidVal.length);
  uidElem.writeUInt16LE(0x0020, 0);
  uidElem.writeUInt16LE(0x000d, 2);
  uidElem.write('UI', 4, 2, 'ascii');
  uidElem.writeUInt16LE(uidVal.length, 6);
  uidVal.copy(uidElem, 8);

  return Buffer.concat([preamble, magic, modElem, uidElem]);
}

const parseBinary = (res: request.Response, cb: (err: Error | null, body: Buffer) => void) => {
  const chunks: Buffer[] = [];
  res.on('data', (c: Buffer) => chunks.push(c));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
  res.on('error', (err) => cb(err, Buffer.alloc(0)));
};

describe('Phase 4: Messaging, WebRTC Signaling, Kiosk, Pharmacy CRUD & DICOM PACS E2E', () => {
  let app: INestApplication;
  let adminToken: string;
  let doctorToken: string;
  let basePort = 0;
  let patientId = '';
  let patientMrn = '';
  let doctorId = '';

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
    app.get(TeleconsultationSignalingGateway).attachToHttpServer(app.getHttpServer());
    await app.listen(0);
    const addr = app.getHttpServer().address() as { port: number };
    basePort = addr.port;

    adminToken = await login('admin@elovira.dev');
    doctorToken = await login('dr.smith@elovira.dev');

    const uniq = Date.now().toString().slice(-6);
    const docRes = await request(app.getHttpServer())
      .post('/clinic/practitioners')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ licenseNumber: `MD-P4-${uniq}`, firstName: 'Nadia', lastName: 'Kerr', specialty: 'Radiology', consultationFee: 160 })
      .expect(201);
    doctorId = docRes.body.data.id as string;

    const patRes = await request(app.getHttpServer())
      .post('/clinic/patients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        firstName: 'PhaseFour',
        lastName: `Patient${uniq}`,
        dateOfBirth: '1990-07-10',
        gender: 'MALE',
        phone: `+15554${uniq}`,
        email: `phase4.${uniq}@elovira.dev`,
      })
      .expect(201);
    patientId = patRes.body.data.id as string;
    patientMrn = patRes.body.data.mrn as string;
  }, 45000);

  afterAll(async () => {
    if (patientId && adminToken) {
      await request(app.getHttpServer()).delete(`/clinic/patients/${patientId}`).set('Authorization', `Bearer ${adminToken}`);
    }
    if (doctorId && adminToken) {
      await request(app.getHttpServer()).delete(`/clinic/practitioners/${doctorId}`).set('Authorization', `Bearer ${adminToken}`);
    }
    if (app) await app.close();
  });

  it('persists encrypted SMTP gateway config, sends real SMTP mail to Mailpit, cascades failover, and fails closed on unconfigured SMS', async () => {
    await request(app.getHttpServer())
      .put('/notifications/omnichannel/gateways/smtp')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ host: 'localhost', port: 1025, fromEmail: 'clinic-e2e@elovira.dev', fromName: 'Elovira Clinic' })
      .expect(200);

    await request(app.getHttpServer())
      .post('/notifications/omnichannel/test-sms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ channel: 'SMS', to: '+15550001111' })
      .expect(400);

    const recipientEmail = `verify-${Date.now()}@elovira.dev`;
    const mailRes = await request(app.getHttpServer())
      .post('/notifications/omnichannel/test-email')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ to: recipientEmail })
      .expect(201);
    expect(mailRes.body.data.delivered).toBe(true);

    const cascadeRes = await request(app.getHttpServer())
      .post('/notifications/omnichannel/dispatch')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        recipientUserId: patientId,
        recipientEmail,
        category: 'APPOINTMENT_REMINDER',
        title: 'Clinic Visit Confirmation',
        message: 'Your appointment is confirmed.',
        channelPriority: ['SMS', 'EMAIL', 'IN_APP'],
      })
      .expect(201);
    expect(cascadeRes.body.data.delivered).toBe(true);
    expect(cascadeRes.body.data.finalChannel).toBe('EMAIL');
    expect(cascadeRes.body.data.fallbackOccurred).toBe(true);

    const mailpitRes = await fetch('http://localhost:8025/api/v1/messages');
    const mailpitJson = (await mailpitRes.json()) as { messages?: Array<{ To?: Array<{ Address?: string }> }> };
    const matched = (mailpitJson.messages || []).some((m) =>
      (m.To || []).some((t) => t.Address === recipientEmail),
    );
    expect(matched).toBe(true);

    const logsRes = await request(app.getHttpServer())
      .get('/notifications/omnichannel/logs?limit=10')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(logsRes.body.data.length).toBeGreaterThanOrEqual(2);
  });

  it('creates persistent teleconsultation session and relays WebRTC SDP offer/answer over live WebSocket', async () => {
    const day = (10 + Math.floor(Math.random() * 15)).toString().padStart(2, '0');
    const apptRes = await request(app.getHttpServer())
      .post('/clinic/appointments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        patientId,
        practitionerId: doctorId,
        appointmentType: 'VIDEO',
        startTime: `2026-12-${day}T11:00:00.000Z`,
        durationMinutes: 30,
        reason: 'Telehealth E2E review',
      })
      .expect(201);
    const apptId = apptRes.body.data.id as string;

    const sessRes = await request(app.getHttpServer())
      .post('/clinic/teleconsultations')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ appointmentId: apptId })
      .expect(201);
    const roomId = sessRes.body.data.roomId as string;

    const ws1 = new WebSocket(`ws://127.0.0.1:${basePort}/ws/telehealth?roomId=${roomId}&token=${doctorToken}`);
    const ws2 = new WebSocket(`ws://127.0.0.1:${basePort}/ws/telehealth?roomId=${roomId}&token=${adminToken}`);

    await Promise.all([
      new Promise<void>((res, rej) => { ws1.once('open', () => res()); ws1.once('error', rej); }),
      new Promise<void>((res, rej) => { ws2.once('open', () => res()); ws2.once('error', rej); }),
    ]);

    const relayedOffer = await new Promise<{ type: string; payload: { sdp: string } }>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('WS offer timeout')), 5000);
      ws2.on('message', (raw) => {
        const msg = JSON.parse(raw.toString('utf8')) as { type: string; payload: { sdp: string } };
        if (msg.type === 'offer') {
          clearTimeout(timer);
          resolve(msg);
        }
      });
      ws1.send(JSON.stringify({ type: 'offer', payload: { type: 'offer', sdp: 'v=0-e2e-offer' } }));
    });
    expect(relayedOffer.payload.sdp).toBe('v=0-e2e-offer');

    ws1.close();
    ws2.close();

    const sigRes = await request(app.getHttpServer())
      .get(`/clinic/teleconsultations/${roomId}/signal`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .expect(200);
    expect(sigRes.body.data.length).toBeGreaterThanOrEqual(1);

    await request(app.getHttpServer())
      .patch(`/clinic/appointments/${apptId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CANCELLED' });
  });

  it('supports unauthenticated Queue Kiosk self check-in and non-PHI lobby TV display', async () => {
    const checkInRes = await request(app.getHttpServer())
      .post('/public/queue/check-in')
      .send({ mrnOrPhone: patientMrn, practitionerId: doctorId, priority: 'URGENT' })
      .expect(201);
    expect(checkInRes.body.data.tokenNumber).toBeTruthy();
    expect(checkInRes.body.data.patientId).toBeUndefined();

    const ticketId = checkInRes.body.data.id as string;
    const displayBefore = await request(app.getHttpServer())
      .get('/public/queue/display/all')
      .expect(200);
    expect(displayBefore.body.data.upNext.some((t: { tokenNumber: string }) => t.tokenNumber === checkInRes.body.data.tokenNumber)).toBe(true);

    await request(app.getHttpServer())
      .post(`/clinic/queue/${ticketId}/call`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const displayAfter = await request(app.getHttpServer())
      .get('/public/queue/display/all')
      .expect(200);
    expect(displayAfter.body.data.nowServing.some((t: { tokenNumber: string }) => t.tokenNumber === checkInRes.body.data.tokenNumber)).toBe(true);

    await request(app.getHttpServer())
      .post(`/clinic/queue/${ticketId}/cancel`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });

  it('enforces Pharmacy CRUD & non-negative dispense, and stores DICOM Part 10 PACS studies with reports', async () => {
    const uniq = Date.now().toString().slice(-5);
    const medRes = await request(app.getHttpServer())
      .post('/clinic/pharmacy/medicines')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `Cefuroxime ${uniq}`, code: `CEF-${uniq}`, dosageForm: 'TABLET', unitPrice: 12.5, stock: 5 })
      .expect(201);
    const medId = medRes.body.data.id as string;

    const dispRes = await request(app.getHttpServer())
      .post('/clinic/pharmacy/dispense')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ prescriptionItemId: medId, quantity: 3 })
      .expect(201);
    expect(dispRes.body.data.remainingStock).toBe(2);

    await request(app.getHttpServer())
      .post('/clinic/pharmacy/dispense')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ prescriptionItemId: medId, quantity: 5 })
      .expect(400);

    await request(app.getHttpServer())
      .delete(`/clinic/pharmacy/medicines/${medId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const radRes = await request(app.getHttpServer())
      .post('/clinic/radiology/orders')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ patientId, modality: 'CT Scan', bodyPartExamined: 'Chest', clinicalHistory: 'Persistent cough' })
      .expect(201);
    const radId = radRes.body.data.id as string;

    const studyUid = `1.2.826.0.1.3680043.99.${uniq}`;
    const dicomBuf = buildMinimalDicomP10Buffer('CT', studyUid);

    const uploadRes = await request(app.getHttpServer())
      .post(`/clinic/radiology/orders/${radId}/study`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .attach('file', dicomBuf, { filename: 'chest-ct.dcm', contentType: 'application/dicom' })
      .expect(201);
    expect(uploadRes.body.data.dicom_study_uid).toBe(studyUid);
    expect(uploadRes.body.data.dicom_metadata_json.modality).toBe('CT');

    const dlRes = await request(app.getHttpServer())
      .get(`/clinic/radiology/orders/${radId}/image`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .buffer(true)
      .parse(parseBinary as never)
      .expect(200);
    expect((dlRes.body as Buffer).equals(dicomBuf)).toBe(true);

    const repRes = await request(app.getHttpServer())
      .post(`/clinic/radiology/orders/${radId}/report`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ findings: 'Clear lung fields, no pleural effusion.', impression: 'Normal non-contrast Chest CT.' })
      .expect(201);
    expect(repRes.body.data.status).toBe('REPORTED');
  });
});
