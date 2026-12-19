/**
 * @fileoverview Unit Tests for RFC IP/CIDR Matching & Zero-Spoof Proxy Resolution
 */

import { getIpVersion, ipMatchesCidr, normalizeIp, parseIpOrCidr } from '../ip-network.helper';
import {
  parseClientTelemetry,
  resolveClientNetwork,
  toExpressTrustProxySetting,
} from '../trusted-proxy-ip.helper';

describe('Enterprise IP Network & Trusted Proxy Security Utilities', () => {
  it('normalizes IPv4, IPv4-mapped IPv6, bracketed IPv6, and ports accurately', () => {
    expect(normalizeIp('192.168.1.50')).toBe('192.168.1.50');
    expect(normalizeIp('::ffff:192.168.1.50')).toBe('192.168.1.50');
    expect(normalizeIp('10.20.30.40:54321')).toBe('10.20.30.40');
    expect(normalizeIp('[2001:DB8::1]:443')).toBe('2001:db8::1');
    expect(normalizeIp('fe80::1%eth0')).toBe('fe80::1');
    expect(normalizeIp('not-an-ip')).toBeNull();
    expect(getIpVersion('2001:db8::1')).toBe(6);
    expect(getIpVersion('::ffff:10.0.0.5')).toBe(4);
  });

  it('validates and checks IPv4 and IPv6 CIDR containment bit-accurately', () => {
    expect(parseIpOrCidr('192.168.1.55/24')?.canonicalCidr).toBe('192.168.1.0/24');
    expect(parseIpOrCidr('2001:db8::1/32')?.isRange).toBe(true);
    expect(parseIpOrCidr('192.168.1.1/33')).toBeNull();
    expect(parseIpOrCidr('bad/cidr')).toBeNull();

    expect(ipMatchesCidr('192.168.1.240', '192.168.1.0/24')).toBe(true);
    expect(ipMatchesCidr('::ffff:192.168.1.240', '192.168.1.0/24')).toBe(true);
    expect(ipMatchesCidr('192.168.2.10', '192.168.1.0/24')).toBe(false);
    expect(ipMatchesCidr('2001:db8:abcd::42', '2001:db8::/32')).toBe(true);
    expect(ipMatchesCidr('2001:db9::1', '2001:db8::/32')).toBe(false);
  });

  it('rejects spoofed X-Forwarded-For and X-Real-IP headers when peer is untrusted or TRUST_PROXY=false', () => {
    const spoofedHeaders = {
      'x-forwarded-for': '127.0.0.1, 10.0.0.5',
      'x-real-ip': '192.168.0.1',
      'cf-ipcountry': 'US',
    };

    const disabledResult = resolveClientNetwork('203.0.113.77', spoofedHeaders, 'false');
    expect(disabledResult.clientIp).toBe('203.0.113.77');
    expect(disabledResult.trustedProxyHop).toBe(false);

    // Peer 198.51.100.12 is outside Docker/loopback trusted proxies -> attacker header discarded!
    const untrustedPeer = resolveClientNetwork(
      '198.51.100.12',
      spoofedHeaders,
      'loopback,uniquelocal',
    );
    expect(untrustedPeer.clientIp).toBe('198.51.100.12');
    expect(untrustedPeer.trustedProxyHop).toBe(false);

    const untrustedTelemetry = parseClientTelemetry(spoofedHeaders, untrustedPeer.trustedProxyHop);
    expect(untrustedTelemetry.countryCode).toBeNull();
  });

  it('extracts rightmost non-proxy client hop behind trusted Docker Nginx proxy', () => {
    // Attacker spoofs "10.0.0.99" at start of XFF, Nginx appends real TCP client "203.0.113.45"
    const res = resolveClientNetwork(
      '172.18.0.5',
      {
        'x-forwarded-for': '10.0.0.99, 203.0.113.45',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/132.0.0.0 Safari/537.36',
        'x-geo-country': 'IN',
        'x-geo-city': 'Bengaluru',
      },
      'loopback,uniquelocal',
    );
    expect(res.clientIp).toBe('203.0.113.45');
    expect(res.trustedProxyHop).toBe(true);
    expect(res.ipVersion).toBe(4);
    expect(toExpressTrustProxySetting('loopback,uniquelocal')).toBe('loopback,uniquelocal');

    const telemetry = parseClientTelemetry(
      {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/132.0.0.0 Safari/537.36',
        'x-geo-country': 'IN',
        'x-geo-city': 'Bengaluru',
      },
      true,
    );
    expect(telemetry.browserName).toBe('Chrome');
    expect(telemetry.osName).toBe('Windows');
    expect(telemetry.deviceType).toBe('desktop');
    expect(telemetry.countryCode).toBe('IN');
    expect(telemetry.city).toBe('Bengaluru');
  });
});
