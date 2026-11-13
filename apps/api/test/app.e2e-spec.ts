/**
 * @fileoverview Enterprise Platform Comprehensive End-to-End (E2E) Test Suite
 * @description
 * Validates the integrated operation of all foundational phases across the platform:
 * 1. Public Infrastructure & Liveness / Readiness Probes
 * 2. Zero-Trust Default-Deny Authorization & Cryptographic Token Authentication
 * 3. Role-Based Access Control (RBAC) & Fine-Grained Privilege Enforcement
 * 4. Multi-Tenant Organization Isolation
 * 5. Finite State Machine Workflows with Role Verification
 * 6. Outbound Webhook Integration Registration
 * 7. Multi-Tier Distributed Settings Store
 * 8. Nested Set Model (MPTT) Organizational Tree Queries
 * 9. Metadata & Dynamic Custom Fields Engine
 * 10. Domain-Neutral Business Primitives (Address, Contact, Currency, UOM)
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

describe('Enterprise Core Platform E2E Integration Suite', () => {
  let app: INestApplication;
  let adminToken: string;
  let memberToken: string;
  let workflowId: string;
  let hierarchyRootId: string;
  let hierarchyChildId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ==========================================
  // 1. HEALTH CHECKS & SYSTEM OBSERVABILITY
  // ==========================================
  describe('1. Health Checks (Public Endpoints)', () => {
    it('GET /health/liveness should return 200 without authentication', () => {
      return request(app.getHttpServer())
        .get('/health/liveness')
        .expect(200)
        .expect((res) => {
          expect(res.body.data.status).toBe('ok');
          expect(typeof res.body.data.uptime).toBe('number');
        });
    });

    it('GET /health/readiness should return 200 with service status', () => {
      return request(app.getHttpServer())
        .get('/health/readiness')
        .expect(200)
        .expect((res) => {
          expect(res.body.data.status).toBe('ready');
          expect(['healthy', 'degraded']).toContain(res.body.data.database);
        });
    });
  });

  // ==========================================
  // 2. ZERO-TRUST DEFAULT-DENY AUTHORIZATION
  // ==========================================
  describe('2. Default-Deny Authorization Security', () => {
    it('GET /iam/roles should reject unauthenticated request with 401', () => {
      return request(app.getHttpServer())
        .get('/iam/roles')
        .expect(401)
        .expect((res) => {
          expect(res.body.error).toBe('Unauthorized');
        });
    });

    it('GET /settings should reject unauthenticated request with 401', () => {
      return request(app.getHttpServer())
        .get('/settings')
        .expect(401);
    });

    it('GET /hierarchy/tree should reject unauthenticated request with 401', () => {
      return request(app.getHttpServer())
        .get('/hierarchy/tree')
        .expect(401);
    });
  });

  // ==========================================
  // 3. IAM & AUTHENTICATION LIFECYCLE
  // ==========================================
  describe('3. User Registration & Authentication Lifecycle', () => {
    it('POST /iam/register should register first user as SuperAdmin', async () => {
      const res = await request(app.getHttpServer())
        .post('/iam/register')
        .send({
          email: 'superadmin@enterprise.com',
          password: 'AdminPassword123!',
          fullName: 'System Administrator',
          tenantId: 'tenant_system',
        })
        .expect(201);

      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.isSuperAdmin).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.passwordHash).toBeUndefined(); // Never leak secrets
      adminToken = res.body.data.token;
    });

    it('POST /iam/login with invalid credentials should return 401', () => {
      return request(app.getHttpServer())
        .post('/iam/login')
        .send({
          email: 'superadmin@enterprise.com',
          password: 'WrongPassword999',
        })
        .expect(401);
    });

    it('POST /iam/login with correct password should return valid session token', async () => {
      const res = await request(app.getHttpServer())
        .post('/iam/login')
        .send({
          email: 'superadmin@enterprise.com',
          password: 'AdminPassword123!',
        })
        .expect(200);

      expect(res.body.data.token).toBeDefined();
    });

    it('POST /iam/register second user as standard member without admin rights', async () => {
      const res = await request(app.getHttpServer())
        .post('/iam/register')
        .send({
          email: 'member@enterprise.com',
          password: 'MemberPassword123!',
          fullName: 'Regular Staff',
          tenantId: 'tenant_acme',
        })
        .expect(201);

      expect(res.body.data.user.isSuperAdmin).toBe(false);
      memberToken = res.body.data.token;
    });
  });

  // ==========================================
  // 4. RBAC & PERMISSION ENFORCEMENT
  // ==========================================
  describe('4. RBAC & Privilege Enforcement', () => {
    it('SuperAdmin with wildcard permissions can access protected /iam/roles', () => {
      return request(app.getHttpServer())
        .get('/iam/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('Standard member missing audit:read permission is rejected from /audit with 403 Forbidden', () => {
      return request(app.getHttpServer())
        .get('/audit')
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403)
        .expect((res) => {
          expect(res.body.error).toBe('Forbidden');
          expect(res.body.message).toContain('Missing required permission');
        });
    });
  });

  // ==========================================
  // 5. WORKFLOWS & FINITE STATE MACHINE
  // ==========================================
  describe('5. Workflows & State Machine Engine', () => {
    it('POST /workflows should register a new configurable state machine', async () => {
      const res = await request(app.getHttpServer())
        .post('/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Purchase Approval Workflow',
          targetEntityType: 'PurchaseOrder',
          initialState: 'Draft',
          states: ['Draft', 'Submitted', 'Approved'],
          transitions: [
            {
              action: 'submit',
              fromState: 'Draft',
              toState: 'Submitted',
              allowedRoles: ['role_member', 'role_superadmin'],
            },
            {
              action: 'approve',
              fromState: 'Submitted',
              toState: 'Approved',
              allowedRoles: ['role_superadmin'],
            },
          ],
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^wf_/);
      expect(res.body.data.name).toBe('Purchase Approval Workflow');
      workflowId = res.body.data.id;
    });

    it('POST /workflows/:id/transition should execute valid state transition', async () => {
      const res = await request(app.getHttpServer())
        .post(`/workflows/${workflowId}/transition`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          recordId: 'po_9001',
          currentState: 'Draft',
          action: 'submit',
          comment: 'Submitting purchase order for review',
        })
        .expect(201);

      expect(res.body.data.newStatus).toBe('Submitted');
      expect(res.body.data.receipt.fromState).toBe('Draft');
      expect(res.body.data.receipt.toState).toBe('Submitted');
    });

    it('GET /workflows/history/:recordId should return state audit trail', async () => {
      const res = await request(app.getHttpServer())
        .get('/workflows/history/po_9001')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].action).toBe('submit');
    });
  });

  // ==========================================
  // 6. OUTBOUND WEBHOOKS & INTEGRATIONS
  // ==========================================
  describe('6. Outbound Webhooks & Event Integrations', () => {
    it('POST /webhooks should register an outbound webhook with description', async () => {
      const res = await request(app.getHttpServer())
        .post('/webhooks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          url: 'https://api.external-partner.com/events',
          events: ['po.approved', 'user.created'],
          description: 'Outbound partner notification endpoint',
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^wh_/);
      expect(res.body.data.events).toContain('po.approved');
    });

    it('GET /webhooks should list registered webhooks for tenant', async () => {
      const res = await request(app.getHttpServer())
        .get('/webhooks')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ==========================================
  // 7. CONFIGURATION & SETTINGS STORE
  // ==========================================
  describe('7. Distributed Settings Management', () => {
    it('POST /settings should persist a configuration setting', async () => {
      const res = await request(app.getHttpServer())
        .post('/settings')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          key: 'platform.security.mfa_enforced',
          value: true,
          description: 'Enforces MFA across all tenant members',
        })
        .expect(201);

      expect(res.body.data.key).toBe('platform.security.mfa_enforced');
      expect(res.body.data.value).toBe(true);
    });

    it('GET /settings/:key should retrieve persisted configuration setting', async () => {
      const res = await request(app.getHttpServer())
        .get('/settings/platform.security.mfa_enforced')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toBe(true);
    });
  });

  // ==========================================
  // 8. NESTED SET HIERARCHY ENGINE
  // ==========================================
  describe('8. Organizational Hierarchy (Nested Set Model)', () => {
    it('POST /hierarchy should create top-level root organization node', async () => {
      const res = await request(app.getHttpServer())
        .post('/hierarchy')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Enterprise Global Corp',
          metadata: { country: 'US', tier: 'Global' },
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^org_/);
      expect(res.body.data.lft).toBe(1);
      expect(res.body.data.rgt).toBe(2);
      expect(res.body.data.depth).toBe(0);
      hierarchyRootId = res.body.data.id;
    });

    it('POST /hierarchy should create child department and expand root bounds', async () => {
      const res = await request(app.getHttpServer())
        .post('/hierarchy')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Engineering & Technology',
          parentId: hierarchyRootId,
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^org_/);
      expect(res.body.data.depth).toBe(1);
      hierarchyChildId = res.body.data.id;

      // Verify root bounds expanded
      const rootRes = await request(app.getHttpServer())
        .get(`/hierarchy/${hierarchyRootId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(rootRes.body.data.lft).toBe(1);
      expect(rootRes.body.data.rgt).toBe(4);
    });

    it('GET /hierarchy/:id/subtree should return descendants using O(1) range check', async () => {
      const res = await request(app.getHttpServer())
        .get(`/hierarchy/${hierarchyRootId}/subtree`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].id).toBe(hierarchyChildId);
    });

    it('GET /hierarchy/:id/ancestors should return breadcrumb path to root', async () => {
      const res = await request(app.getHttpServer())
        .get(`/hierarchy/${hierarchyChildId}/ancestors`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].id).toBe(hierarchyRootId);
    });

    it('GET /hierarchy/tree should return nested JSON hierarchy tree', async () => {
      const res = await request(app.getHttpServer())
        .get('/hierarchy/tree')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].children).toHaveLength(1);
      expect(res.body.data[0].children[0].name).toBe('Engineering & Technology');
    });
  });

  // ==========================================
  // 9. METADATA & CUSTOM FIELDS ENGINE
  // ==========================================
  describe('9. Metadata & Dynamic Custom Fields Engine', () => {
    it('POST /metadata/custom-fields should register custom field with regex constraint', async () => {
      const res = await request(app.getHttpServer())
        .post('/metadata/custom-fields')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          entityType: 'User',
          fieldName: 'corporateCostCenter',
          label: 'Corporate Cost Center',
          fieldType: 'text',
          isRequired: true,
          validationRegex: '^CC-\\d{4}$',
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^cf_/);
      expect(res.body.data.fieldName).toBe('corporateCostCenter');
    });

    it('POST /metadata/custom-fields/validate should pass valid payload', async () => {
      const res = await request(app.getHttpServer())
        .post('/metadata/custom-fields/validate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          entityType: 'User',
          data: {
            corporateCostCenter: 'CC-9042',
          },
        })
        .expect(201);

      expect(res.body.data.isValid).toBe(true);
      expect(res.body.data.sanitizedData.corporateCostCenter).toBe('CC-9042');
    });

    it('POST /metadata/custom-fields/validate should reject input violating regex pattern', async () => {
      const res = await request(app.getHttpServer())
        .post('/metadata/custom-fields/validate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          entityType: 'User',
          data: {
            corporateCostCenter: 'INVALID_FORMAT',
          },
        })
        .expect(201);

      expect(res.body.data.isValid).toBe(false);
      expect(res.body.data.errors.length).toBeGreaterThan(0);
    });
  });

  // ==========================================
  // 10. DOMAIN-NEUTRAL BUSINESS PRIMITIVES
  // ==========================================
  describe('10. Domain-Neutral Business Primitives', () => {
    let addressId: string;
    let contactId: string;

    it('POST /primitives/addresses should create standardized address', async () => {
      const res = await request(app.getHttpServer())
        .post('/primitives/addresses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          street1: '100 Market Street',
          city: 'San Francisco',
          stateOrProvince: 'CA',
          postalCode: '94105',
          countryCode: 'US',
          type: 'headquarters',
          latitude: 37.7937,
          longitude: -122.3965,
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^addr_/);
      addressId = res.body.data.id;
    });

    it('GET /primitives/addresses/:id/label should return formatted mailing label', async () => {
      const res = await request(app.getHttpServer())
        .get(`/primitives/addresses/${addressId}/label`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data.label).toContain('100 Market Street');
      expect(res.body.data.label).toContain('San Francisco, CA, 94105');
      expect(res.body.data.label).toContain('US');
    });

    it('POST /primitives/contacts should register stakeholder contact', async () => {
      const res = await request(app.getHttpServer())
        .post('/primitives/contacts')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          firstName: 'Marcus',
          lastName: 'Aurelius',
          email: 'marcus@enterprise.com',
          phone: '+14155552399',
          designation: 'Head of Operations',
          preferredChannel: 'email',
        })
        .expect(201);

      expect(res.body.data.id).toMatch(/^cnt_/);
      contactId = res.body.data.id;
    });

    it('POST /primitives/contacts/:id/verify/:channel should verify contact email', async () => {
      const res = await request(app.getHttpServer())
        .post(`/primitives/contacts/${contactId}/verify/email`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);

      expect(res.body.data.isEmailVerified).toBe(true);
    });

    it('POST /primitives/currency/convert should accurately convert currencies', async () => {
      const res = await request(app.getHttpServer())
        .post('/primitives/currency/convert')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 250,
          fromCurrency: 'USD',
          toCurrency: 'GBP',
        })
        .expect(201);

      expect(res.body.data.sourceCurrency).toBe('USD');
      expect(res.body.data.targetCurrency).toBe('GBP');
      expect(res.body.data.targetAmount).toBe(197.5); // 250 * 0.79
    });

    it('POST /primitives/uom/convert should convert measurement units (km to m)', async () => {
      const res = await request(app.getHttpServer())
        .post('/primitives/uom/convert')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          value: 12.5,
          fromUom: 'km',
          toUom: 'm',
        })
        .expect(201);

      expect(res.body.data.category).toBe('length');
      expect(res.body.data.toValue).toBe(12500);
    });

    it('POST /primitives/uom/convert should reject incompatible categories (mass to time)', async () => {
      return request(app.getHttpServer())
        .post('/primitives/uom/convert')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          value: 50,
          fromUom: 'kg',
          toUom: 'hr',
        })
        .expect(400);
    });
  });

  // ==========================================
  // 11. ENTERPRISE UNIVERSAL MODULES (11-29)
  // ==========================================
  describe('11. Enterprise Universal Modules Suite', () => {
    it('POST /teams should create a team and list teams', async () => {
      const res = await request(app.getHttpServer())
        .post('/teams')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Platform Engineering', description: 'Core Infrastructure' })
        .expect(201);
      expect(res.body.data.name).toBe('Platform Engineering');

      const listRes = await request(app.getHttpServer())
        .get('/teams')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(listRes.body.data.length).toBeGreaterThan(0);
    });

    it('POST /tasks should create a task', async () => {
      const res = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Deploy release v2', description: 'Production rollout v2' })
        .expect(201);
      expect(res.body.data.title).toBe('Deploy release v2');
    });

    it('POST /notifications should create and send in-app notification', async () => {
      const res = await request(app.getHttpServer())
        .post('/notifications/send')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ recipientId: 'usr_admin', title: 'System Alert', body: 'All systems green', channel: 'in_app' })
        .expect(201);
      expect(res.body.data.title).toBe('System Alert');
    });

    it('POST /scheduling/tasks should register a recurring cron task', async () => {
      const res = await request(app.getHttpServer())
        .post('/scheduling/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Midnight Log Rotation', cronExpression: '0 0 * * *', targetService: 'log-cleaner', action: 'rotate' })
        .expect(201);
      expect(res.body.data.name).toBe('Midnight Log Rotation');
    });

    it('POST /localization/locales should register new locale and translate', async () => {
      await request(app.getHttpServer())
        .post('/localization/locales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ code: 'fr-FR', name: 'French', currencyCode: 'EUR' })
        .expect(201);

      await request(app.getHttpServer())
        .post('/localization/translations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          namespace: 'ui',
          key: 'greeting',
          values: { 'fr-FR': 'Bonjour, {name}!' },
        })
        .expect(201);

      const transRes = await request(app.getHttpServer())
        .get('/localization/translate?namespace=ui&key=greeting&locale=fr-FR&params={"name":"Pierre"}')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(transRes.body.data.text).toBe('Bonjour, Pierre!');
    });

    it('GET /branding should return corporate white-label branding', async () => {
      const res = await request(app.getHttpServer())
        .get('/branding')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(res.body.data.assets.appTitle).toBeDefined();
    });

    it('POST /search/index and GET /search should index and query documents', async () => {
      await request(app.getHttpServer())
        .post('/search/index')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ id: 'e2e_doc_1', entityType: 'Article', title: 'Enterprise NestJS Architecture', body: 'Modular DDD clean code' })
        .expect(201);

      const res = await request(app.getHttpServer())
        .get('/search?q=NestJS')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(res.body.data.total).toBeGreaterThan(0);
    });

    it('POST /reference-data/tables should register master data tables', async () => {
      const res = await request(app.getHttpServer())
        .post('/reference-data/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ code: 'CASE_SEVERITY', name: 'Case Severity Levels' })
        .expect(201);
      expect(res.body.data.code).toBe('CASE_SEVERITY');
    });

    it('POST /numbering/series should configure series and mint sequential number', async () => {
      await request(app.getHttpServer())
        .post('/numbering/series')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seriesKey: 'DOC', prefix: 'DOC', pattern: '{PREFIX}-{#####}', padding: 4 })
        .expect(201);

      const res = await request(app.getHttpServer())
        .post('/numbering/series/DOC/next')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(res.body.data.number).toBe('DOC-0001');
    });

    it('POST /governance/consent should record GDPR consent', async () => {
      const res = await request(app.getHttpServer())
        .post('/governance/consent')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userId: 'usr_admin', purpose: 'essential_cookies', isGranted: true })
        .expect(201);
      expect(res.body.data.isGranted).toBe(true);
    });

    it('POST /connectors should register external API connector', async () => {
      const res = await request(app.getHttpServer())
        .post('/connectors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Payment Connector', protocol: 'http_rest', baseUrl: 'https://example.com/api', authStrategy: 'none' })
        .expect(201);
      expect(res.body.data.name).toBe('Payment Connector');
    });

    it('POST /backup/snapshots should create snapshot and verify it', async () => {
      const res = await request(app.getHttpServer())
        .post('/backup/snapshots')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'E2E Full Snapshot', type: 'full' })
        .expect(201);
      expect(res.body.data.id).toBeDefined();

      const verifyRes = await request(app.getHttpServer())
        .post('/backup/snapshots/' + res.body.data.id + '/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(verifyRes.body.data.status).toBe('verified');
    });

    it('POST /plugins should install plugin and toggle activation', async () => {
      const res = await request(app.getHttpServer())
        .post('/plugins')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'datadog-metrics', version: '2.1.0' })
        .expect(201);
      expect(res.body.data.name).toBe('datadog-metrics');

      const toggleRes = await request(app.getHttpServer())
        .patch('/plugins/' + res.body.data.id + '/toggle')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ activate: true })
        .expect(200);
      expect(toggleRes.body.data.status).toBe('active');
    });

    it('POST /trash should soft-delete entity and restore it', async () => {
      const res = await request(app.getHttpServer())
        .post('/trash')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'Report', entityId: 'rep_99', entityName: 'Sales Q3', payload: { q3: 100 } })
        .expect(201);
      expect(res.body.data.id).toBeDefined();

      const restoreRes = await request(app.getHttpServer())
        .post('/trash/' + res.body.data.id + '/restore')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(restoreRes.body.data.success).toBe(true);
    });

    it('POST /comments should post comment with parsed mentions', async () => {
      const res = await request(app.getHttpServer())
        .post('/comments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'Bug', entityId: 'bug_1', content: 'Investigating @dev_lead' })
        .expect(201);
      expect(res.body.data.mentions).toEqual(['dev_lead']);
    });

    it('POST /migrations should register migration and execute it', async () => {
      const res = await request(app.getHttpServer())
        .post('/migrations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'V3 Tenant Addons',
          version: 3,
          steps: [{ stepNumber: 1, name: 'Init addons', targetEntity: 'Tenant', action: 'init' }],
        })
        .expect(201);
      expect(res.body.data.version).toBe(3);

      const execRes = await request(app.getHttpServer())
        .post('/migrations/' + res.body.data.id + '/execute')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(execRes.body.data.status).toBe('completed');
    });

    it('POST /history/snapshots should record revision and compare diff', async () => {
      await request(app.getHttpServer())
        .post('/history/snapshots')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'Order', entityId: 'ord_1', snapshot: { total: 100, status: 'Draft' } })
        .expect(201);

      await request(app.getHttpServer())
        .post('/history/snapshots')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'Order', entityId: 'ord_1', snapshot: { total: 150, status: 'Confirmed' } })
        .expect(201);

      const diffRes = await request(app.getHttpServer())
        .get('/history/Order/ord_1/diff?revA=1&revB=2')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(diffRes.body.data.length).toBe(2);
    });

    it('POST /security-ops/ip-rules should add IP rule and check blocked IP', async () => {
      await request(app.getHttpServer())
        .post('/security-ops/ip-rules')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ipAddress: '198.51.100.99', action: 'block', reason: 'Abuse detected' })
        .expect(201);

      const checkRes = await request(app.getHttpServer())
        .get('/security-ops/ip-rules/check?ip=198.51.100.99')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(checkRes.body.data.isBlocked).toBe(true);
    });

    it('POST /iam/api-keys should mint API key and list active keys', async () => {
      const res = await request(app.getHttpServer())
        .post('/iam/api-keys')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Worker Service', permissions: ['jobs:read', 'jobs:write'] })
        .expect(201);
      expect(res.body.data.rawKey).toBeDefined();

      const listRes = await request(app.getHttpServer())
        .get('/iam/api-keys')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(listRes.body.data.length).toBeGreaterThan(0);
    });

    it('POST /jobs/enqueue, GET /jobs/metrics, and GET /jobs/dlq should manage background worker lifecycle', async () => {
      const enqueueRes = await request(app.getHttpServer())
        .post('/jobs/enqueue')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'send.email',
          queueName: 'notifications',
          data: { recipient: 'user@example.com', subject: 'Welcome' },
          priority: 2,
        })
        .expect(201);
      expect(enqueueRes.body.data.id).toBeDefined();
      expect(enqueueRes.body.data.status).toBe('pending');
      expect(enqueueRes.body.data.queueName).toBe('notifications');

      const metricsRes = await request(app.getHttpServer())
        .get('/jobs/metrics')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(metricsRes.body.data.total).toBeGreaterThan(0);
      expect(metricsRes.body.data.byQueue['notifications']).toBeDefined();

      const dlqRes = await request(app.getHttpServer())
        .get('/jobs/dlq')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(dlqRes.body.data.total).toBeDefined();
    });
  });

  // =========================================================================
  // 12. ADVANCED ENTERPRISE SUITES (FRAPPE & FLEETBASE ENGINES)
  // =========================================================================
  describe('12. Advanced Enterprise Capabilities (Frappe & Fleetbase Suites)', () => {
    it('Submittable Ledger: create draft -> submit (freeze) -> cancel -> amend -> lineage', async () => {
      // 1. Create Draft (docstatus 0)
      const draftRes = await request(app.getHttpServer())
        .post('/documents/ledger')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'PurchaseOrder', payload: { vendor: 'Acme', total: 10000 } })
        .expect(201);
      const docId = draftRes.body.data.id;
      expect(draftRes.body.data.docstatus).toBe(0);

      // 2. Submit (docstatus 1 - permanently frozen)
      const submitRes = await request(app.getHttpServer())
        .post('/documents/ledger/' + docId + '/submit')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(submitRes.body.data.docstatus).toBe(1);

      // 3. Cancel (docstatus 2)
      const cancelRes = await request(app.getHttpServer())
        .post('/documents/ledger/' + docId + '/cancel')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Re-negotiated discounts' })
        .expect(201);
      expect(cancelRes.body.data.docstatus).toBe(2);

      // 4. Amend (docstatus 0 with amended_from link)
      const amendRes = await request(app.getHttpServer())
        .post('/documents/ledger/' + docId + '/amend')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ updatedPayload: { total: 8500 } })
        .expect(201);
      expect(amendRes.body.data.docstatus).toBe(0);
      expect(amendRes.body.data.amendedFrom).toBe(docId);
      expect(amendRes.body.data.payload.total).toBe(8500);

      // 5. Lineage chain
      const lineageRes = await request(app.getHttpServer())
        .get('/documents/ledger/' + amendRes.body.data.id + '/lineage')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(lineageRes.body.data.length).toBe(2);
    });

    it('Auto-Repeat: register recurring rule and execute recurrence copy', async () => {
      const ruleRes = await request(app.getHttpServer())
        .post('/scheduling/auto-repeat')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          entityType: 'SubscriptionInvoice',
          referenceId: 'inv_sub_01',
          frequency: 'MONTHLY',
          startDate: '2026-10-15',
          autoSubmit: true,
        })
        .expect(201);
      expect(ruleRes.body.data.id).toBeDefined();

      const execRes = await request(app.getHttpServer())
        .post('/scheduling/auto-repeat/' + ruleRes.body.data.id + '/execute')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(execRes.body.data.clonedId).toBe('inv_sub_01-REC-1');
      expect(execRes.body.data.totalExecutions).toBe(1);
    });

    it('Audit Hash Chain: append block and verify non-repudiable integrity', async () => {
      await request(app.getHttpServer())
        .post('/audit/hash-chain/block')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ payload: { action: 'SECURITY_KEY_ROTATED' } })
        .expect(201);

      const verifyRes = await request(app.getHttpServer())
        .post('/audit/hash-chain/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(verifyRes.body.data.verified).toBe(true);
      expect(verifyRes.body.data.tamperedBlockIndex).toBeNull();
    });

    it('Field-Level Permissions: mask PermLevel fields for unauthorized roles', async () => {
      await request(app.getHttpServer())
        .post('/iam/field-permissions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          roleId: 'role_hr_officer',
          entityType: 'Employee',
          fieldName: 'compensation',
          permLevel: 2,
          allowRead: true,
          allowWrite: true,
        })
        .expect(201);

      // Caller without role_hr_officer
      const filterRes = await request(app.getHttpServer())
        .post('/iam/field-permissions/filter')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          entityType: 'Employee',
          roleIds: ['role_viewer'],
          payload: { name: 'Bob', compensation: 180000, title: 'Engineer' },
        })
        .expect(201);
      expect(filterRes.body.data.name).toBe('Bob');
      expect(filterRes.body.data.compensation).toBeUndefined();
    });

    it('User Permissions: evaluate dynamic dimension match constraints', async () => {
      await request(app.getHttpServer())
        .post('/iam/user-permissions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: 'usr_doc_1',
          dimension: 'department',
          allowedValues: ['Neurology', 'Oncology'],
          isStrict: true,
        })
        .expect(201);

      const evalRes = await request(app.getHttpServer())
        .post('/iam/user-permissions/evaluate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userId: 'usr_doc_1', dimension: 'department', targetValue: 'Neurology' })
        .expect(201);
      expect(evalRes.body.data).toBe(true);
    });

    it('User Impersonation: start short-lived delegation session and terminate it', async () => {
      const startRes = await request(app.getHttpServer())
        .post('/iam/impersonation/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ targetUserId: 'usr_client_42', reason: 'Assisting with account setup' })
        .expect(201);
      expect(startRes.body.data.sessionId).toBeDefined();
      expect(startRes.body.data.delegationToken).toBeDefined();

      const termRes = await request(app.getHttpServer())
        .post('/iam/impersonation/terminate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ impersonationSessionId: startRes.body.data.sessionId })
        .expect(201);
      expect(termRes.body.data.isActive).toBe(false);
    });

    it('Record Locks: acquire exclusive lease and release it', async () => {
      const lockRes = await request(app.getHttpServer())
        .post('/collaboration/locks/acquire')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'ClinicalChart', recordId: 'chart_99', ttlSeconds: 45 })
        .expect(201);
      expect(lockRes.body.data.acquired).toBe(true);
      expect(lockRes.body.data.collisionWarning).toBe(false);

      const relRes = await request(app.getHttpServer())
        .post('/collaboration/locks/release')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ entityType: 'ClinicalChart', recordId: 'chart_99' })
        .expect(201);
      expect(relRes.body.data.released).toBe(true);
    });

    it('Omnichannel Dispatch: waterfall multi-channel notification failover', async () => {
      const dispatchRes = await request(app.getHttpServer())
        .post('/notifications/omnichannel/dispatch')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          recipientUserId: 'usr_sarah',
          category: 'SECURITY_ALERT',
          title: 'Suspicious Activity',
          message: 'Anomalous login flagged',
          channelPriority: ['PUSH', 'SMS', 'EMAIL', 'IN_APP'],
        })
        .expect(201);
      expect(dispatchRes.body.data.delivered).toBe(true);
      expect(dispatchRes.body.data.dispatchId).toBeDefined();
    });

    it('Bulk Import: execute transactional dry-run verification', async () => {
      const dryRunRes = await request(app.getHttpServer())
        .post('/data-exchange/import/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          entityType: 'Customer',
          columnMapping: { 'Client Name': 'name', 'Contact Email': 'email' },
          rows: [
            { 'Client Name': 'Alpha Corp', 'Contact Email': 'alpha@corp.com' },
            { 'Client Name': '', 'Contact Email': 'invalid_email' },
          ],
          dryRunOnly: true,
        })
        .expect(201);
      expect(dryRunRes.body.data.isDryRun).toBe(true);
      expect(dryRunRes.body.data.isValid).toBe(false);
      expect(dryRunRes.body.data.validRowCount).toBe(1);
      expect(dryRunRes.body.data.persistedCount).toBe(0);
    });

    it('Prepared Reports: enqueue asynchronous heavy analytical query', async () => {
      const prepRes = await request(app.getHttpServer())
        .post('/reporting/prepared')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reportName: 'Annual Financial Reconciliation 2026' })
        .expect(201);
      expect(prepRes.body.data.status).toBe('COMPLETED');
      expect(prepRes.body.data.rowCount).toBe(12500);
      expect(prepRes.body.data.resultUri).toContain('.parquet');
    });

    it('Security Ops: evaluate device login and detect impossible travel', async () => {
      const anomalyRes = await request(app.getHttpServer())
        .post('/security-ops/devices/evaluate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: 'usr_sec_test',
          deviceFingerprint: 'dev_win11_unknown',
          ipAddress: '198.51.100.12',
          latitude: 40.7128,
          longitude: -74.006,
        })
        .expect(201);
      expect(anomalyRes.body.data.requiresMfa).toBe(true);
      expect(anomalyRes.body.data.reasons.length).toBeGreaterThan(0);
    });

    it('Spatial Primitives: compute Haversine distance and evaluate geofence', async () => {
      const distRes = await request(app.getHttpServer())
        .post('/primitives/spatial/distance')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ lat1: 40.7128, lon1: -74.006, lat2: 34.0522, lon2: -118.2437 })
        .expect(201);
      expect(distRes.body.data.distanceKm).toBeGreaterThan(3900);

      const geoRes = await request(app.getHttpServer())
        .post('/primitives/spatial/geofence/evaluate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          geofenceName: 'Metro Hub',
          latitude: 40.75,
          longitude: -73.98,
          polygon: [
            { lat: 40.8, lon: -74.05 },
            { lat: 40.8, lon: -73.9 },
            { lat: 40.7, lon: -73.9 },
            { lat: 40.7, lon: -74.05 },
          ],
        })
        .expect(201);
      expect(geoRes.body.data.isInside).toBe(true);
    });
  });
});



