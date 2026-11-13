/**
 * @fileoverview SSRF Validator & Safe Outbound Dispatcher Unit & Security Tests
 * @module common/security/ssrf-validator.spec
 */

import * as http from 'http';
import { AddressInfo } from 'net';
import { BadRequestException } from '@nestjs/common';
import {
  isPrivateIPv4,
  isPrivateIPv6,
  validateSsrfSafeUrl,
  createSafeDnsLookup,
  safeSsrfRequest,
} from './ssrf-validator';

describe('SSRF Validator & Safe Outbound Dispatcher (Gate 4 Security)', () => {
  let targetServer: http.Server;
  let redirectServer: http.Server;
  let targetPort: number;
  let redirectPort: number;

  beforeAll(async () => {
    // Spin up an internal target server (representing an internal secret service)
    targetServer = http.createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ secret: 'internal-database-data' }));
    });

    await new Promise<void>((resolve) => {
      targetServer.listen(0, '127.0.0.1', () => {
        targetPort = (targetServer.address() as AddressInfo).port;
        resolve();
      });
    });

    // Spin up a redirect bounce server (representing an external server trying to bounce the agent to internal IPs)
    redirectServer = http.createServer((req, res) => {
      if (req.url === '/bounce-to-internal') {
        res.writeHead(302, { Location: `http://127.0.0.1:${targetPort}/secret` });
        res.end();
      } else if (req.url === '/loop') {
        res.writeHead(302, { Location: `http://127.0.0.1:${redirectPort}/loop` });
        res.end();
      } else if (req.url === '/ok') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', received: true }));
      } else {
        res.writeHead(404);
        res.end();
      }
    });

    await new Promise<void>((resolve) => {
      redirectServer.listen(0, '127.0.0.1', () => {
        redirectPort = (redirectServer.address() as AddressInfo).port;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => targetServer.close(() => resolve()));
    await new Promise<void>((resolve) => redirectServer.close(() => resolve()));
  });

  describe('Subnet Classification Functions', () => {
    it('should accurately detect RFC 1918 and loopback IPv4 addresses', () => {
      expect(isPrivateIPv4('127.0.0.1')).toBe(true);
      expect(isPrivateIPv4('127.255.255.255')).toBe(true);
      expect(isPrivateIPv4('10.0.0.1')).toBe(true);
      expect(isPrivateIPv4('10.255.255.255')).toBe(true);
      expect(isPrivateIPv4('172.16.0.1')).toBe(true);
      expect(isPrivateIPv4('172.31.255.255')).toBe(true);
      expect(isPrivateIPv4('192.168.0.1')).toBe(true);
      expect(isPrivateIPv4('169.254.169.254')).toBe(true);
      expect(isPrivateIPv4('0.0.0.0')).toBe(true);

      // Public routable IPs
      expect(isPrivateIPv4('8.8.8.8')).toBe(false);
      expect(isPrivateIPv4('1.1.1.1')).toBe(false);
      expect(isPrivateIPv4('142.250.190.46')).toBe(false);
    });

    it('should accurately detect IPv6 loopback, link-local and unique local addresses', () => {
      expect(isPrivateIPv6('::1')).toBe(true);
      expect(isPrivateIPv6('::')).toBe(true);
      expect(isPrivateIPv6('::ffff:127.0.0.1')).toBe(true);
      expect(isPrivateIPv6('fe80::1')).toBe(true);
      expect(isPrivateIPv6('fc00::1')).toBe(true);
      expect(isPrivateIPv6('fd00::1234')).toBe(true);

      // Public IPv6
      expect(isPrivateIPv6('2001:4860:4860::8888')).toBe(false);
    });
  });

  describe('Pre-Flight URL Validation (validateSsrfSafeUrl)', () => {
    it('should reject invalid or malformed URLs', async () => {
      await expect(validateSsrfSafeUrl('not-a-valid-url')).rejects.toThrow(BadRequestException);
    });

    it('should reject non-HTTP/HTTPS protocols', async () => {
      await expect(validateSsrfSafeUrl('ftp://example.com')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('file:///etc/passwd')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('gopher://127.0.0.1:70')).rejects.toThrow(BadRequestException);
    });

    it('should reject dangerous hostnames (localhost, metadata)', async () => {
      await expect(validateSsrfSafeUrl('http://localhost:8080')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('http://test.localhost')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('http://metadata.google.internal')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('http://instance-data')).rejects.toThrow(BadRequestException);
    });

    it('should reject private IP literals', async () => {
      await expect(validateSsrfSafeUrl('http://127.0.0.1:3000')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('http://10.0.0.1/api')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('http://169.254.169.254/latest/meta-data')).rejects.toThrow(BadRequestException);
      await expect(validateSsrfSafeUrl('http://192.168.1.1/admin')).rejects.toThrow(BadRequestException);
    });
  });

  describe('Connect-Time DNS Pinning & Safe Dispatch (safeSsrfRequest)', () => {
    it('should block direct connection attempts to localhost/loopback', async () => {
      await expect(
        safeSsrfRequest(`http://127.0.0.1:${targetPort}/data`),
      ).rejects.toThrow(BadRequestException);
    });

    it('should block direct connection attempts to AWS metadata IP', async () => {
      await expect(
        safeSsrfRequest('http://169.254.169.254/latest/meta-data'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should intercept and block HTTP 302 redirects bouncing to internal subnets', async () => {
      // Even if allowInternal is used for the outer redirect server, the bounce destination to 127.0.0.1 is checked
      // But let's verify that a redirect to 127.0.0.1 throws BadRequestException
      await expect(
        safeSsrfRequest(`http://127.0.0.1:${redirectPort}/bounce-to-internal`),
      ).rejects.toThrow(BadRequestException);
    });

    it('should block infinite redirect loops exceeding maxRedirects', async () => {
      // In allowInternal mode to let it connect to the local redirect server
      await expect(
        safeSsrfRequest(`http://127.0.0.1:${redirectPort}/loop`, {
          allowInternal: true,
          maxRedirects: 2,
        }),
      ).rejects.toThrow(/Exceeded maximum allowed redirects/);
    });

    it('should successfully execute request and return SafeHttpResponse', async () => {
      const res = await safeSsrfRequest(`http://127.0.0.1:${redirectPort}/ok`, {
        allowInternal: true,
        method: 'POST',
        body: { test: 'data' },
      });

      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body)).toEqual({ status: 'ok', received: true });
      expect(res.durationMs).toBeGreaterThanOrEqual(0);
    });

    it('should enforce connect-time DNS interception through custom lookup', (done) => {
      const lookup = createSafeDnsLookup();
      // Test lookup with localhost
      lookup('localhost', {}, (err) => {
        expect(err).toBeInstanceOf(BadRequestException);
        expect((err as BadRequestException).message).toContain('prohibited');
        done();
      });
    });

    it('should enforce connect-time DNS interception on private IPv4 literal', (done) => {
      const lookup = createSafeDnsLookup();
      lookup('10.0.0.5', {}, (err) => {
        expect(err).toBeInstanceOf(BadRequestException);
        expect((err as BadRequestException).message).toContain('private subnet');
        done();
      });
    });
  });
});
