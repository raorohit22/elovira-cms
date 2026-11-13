import { BadRequestException, NotFoundException } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { isPrivateIPv4, isPrivateIPv6, validateSsrfSafeUrl } from '../../common/security/ssrf-validator';

describe('WebhookService (Signed Outbound Integrations & SSRF Hardening)', () => {
  let service: WebhookService;

  beforeEach(() => {
    service = new WebhookService();
  });

  describe('SSRF Protection Validator (SEC-001)', () => {
    it('should identify private IPv4 ranges correctly', () => {
      expect(isPrivateIPv4('127.0.0.1')).toBe(true);
      expect(isPrivateIPv4('10.0.0.1')).toBe(true);
      expect(isPrivateIPv4('172.16.0.1')).toBe(true);
      expect(isPrivateIPv4('172.31.255.255')).toBe(true);
      expect(isPrivateIPv4('192.168.1.1')).toBe(true);
      expect(isPrivateIPv4('169.254.169.254')).toBe(true);
      expect(isPrivateIPv4('0.0.0.0')).toBe(true);
      expect(isPrivateIPv4('100.64.0.1')).toBe(true);

      // Public routable IPs
      expect(isPrivateIPv4('8.8.8.8')).toBe(false);
      expect(isPrivateIPv4('1.1.1.1')).toBe(false);
      expect(isPrivateIPv4('142.250.190.46')).toBe(false);
    });

    it('should identify private IPv6 ranges correctly', () => {
      expect(isPrivateIPv6('::1')).toBe(true);
      expect(isPrivateIPv6('::')).toBe(true);
      expect(isPrivateIPv6('::ffff:127.0.0.1')).toBe(true);
      expect(isPrivateIPv6('fe80::1')).toBe(true);
      expect(isPrivateIPv6('fc00::1')).toBe(true);
      expect(isPrivateIPv6('fd12:3456:789a::1')).toBe(true);
    });

    it('should reject loopback and private literal addresses', async () => {
      await expect(
        validateSsrfSafeUrl('http://127.0.0.1:8080/webhook'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validateSsrfSafeUrl('http://10.0.0.5/api/events'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validateSsrfSafeUrl('http://169.254.169.254/latest/meta-data'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validateSsrfSafeUrl('http://192.168.0.1/hook'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject dangerous hostnames (localhost, metadata)', async () => {
      await expect(
        validateSsrfSafeUrl('http://localhost:3000/callback'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validateSsrfSafeUrl('http://metadata.google.internal/computeMetadata/v1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject non-HTTP/HTTPS protocols', async () => {
      await expect(
        validateSsrfSafeUrl('ftp://example.com/files'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validateSsrfSafeUrl('file:///etc/passwd'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validateSsrfSafeUrl('gopher://127.0.0.1:70/'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Webhook Registration & Signatures', () => {
    it('should reject registration of SSRF-prohibited endpoints', async () => {
      await expect(
        service.registerEndpoint(
          {
            url: 'http://169.254.169.254/metadata',
            events: ['user.created'],
            description: 'Malicious SSRF webhook',
          },
          'tenant_1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should register an outbound webhook and generate secret for valid URL', async () => {
      const endpoint = await service.registerEndpoint(
        {
          url: 'https://webhook.site/test-endpoint',
          events: ['user.created', 'order.*'],
          description: 'Customer notification webhook',
        },
        'tenant_1',
      );

      expect(endpoint.id).toBeDefined();
      expect(endpoint.secret).toContain('whsec_');
      expect(endpoint.url).toBe('https://webhook.site/test-endpoint');
    });

    it('should generate HMAC-SHA256 signature with anti-replay timestamp', () => {
      const secret = 'whsec_test_secret_key_12345';
      const payload = JSON.stringify({ event: 'user.created', id: 'usr_1' });
      const timestamp = 1700000000;

      const signatureHeader = service.generateSignatureHeader(secret, payload, timestamp);
      expect(signatureHeader).toContain('t=1700000000,v1=');
      expect(signatureHeader.split(',').length).toBe(2);
    });
  });

  describe('Gate 4: Outbound Dispatch, Exponential Backoff & Audit Logging', () => {
    it('should simulate delivery and produce a persistent delivery log', async () => {
      const endpoint = await service.registerEndpoint(
        {
          url: 'https://webhook.site/customer-events',
          events: ['order.paid'],
          description: 'Order paid listener',
        },
        'tenant_alpha',
      );

      const log = await service.simulateDelivery(endpoint.id, 'order.paid', { orderId: 'ord_123', amount: 99.99 });

      expect(log.id).toBeDefined();
      expect(log.webhookId).toBe(endpoint.id);
      expect(log.eventName).toBe('order.paid');
      expect(log.isSuccessful).toBe(true);
      expect(log.statusCode).toBe(200);
      expect(log.attempts).toBe(1);

      // Verify retrieval from delivery logs
      const logs = await service.getDeliveryLogs(endpoint.id, 'tenant_alpha');
      expect(logs.length).toBe(1);
      expect(logs[0].id).toBe(log.id);
      expect(logs[0].eventName).toBe('order.paid');
    });

    it('should throw NotFoundException for non-existent webhook dispatch', async () => {
      await expect(
        service.dispatchWebhook('wh_non_existent', 'event.fired', {}),
      ).rejects.toThrow(NotFoundException);
    });

    it('should persist webhook subscriptions and logs to PostgreSQL when DatabaseService is injected', async () => {
      const mockQuery = jest.fn().mockResolvedValue({ rows: [] });
      const mockDbService: any = {
        getPool: jest.fn().mockReturnValue({}),
        query: mockQuery,
      };

      const dbEnabledService = new WebhookService(mockDbService);

      const endpoint = await dbEnabledService.registerEndpoint(
        {
          url: 'https://webhook.site/db-test',
          events: ['invoice.created'],
          description: 'Database backed webhook',
        },
        'tenant_db',
      );

      expect(mockQuery).toHaveBeenCalledTimes(1);
      expect(mockQuery.mock.calls[0][0]).toContain('INSERT INTO webhook_subscriptions');

      await dbEnabledService.simulateDelivery(endpoint.id, 'invoice.created', { invoiceId: 'inv_101' });

      expect(mockQuery).toHaveBeenCalledTimes(2);
      expect(mockQuery.mock.calls[1][0]).toContain('INSERT INTO webhook_delivery_logs');
    });
  });
});
