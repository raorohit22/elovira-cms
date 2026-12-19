/**
 * @fileoverview Zero-Spoof Trusted Proxy Client IP & Telemetry Resolver
 * @module common/utils/trusted-proxy-ip.helper
 * @description
 * Determines the authoritative client IP address using `TRUST_PROXY` configuration.
 * Defends against `X-Forwarded-For` / `X-Real-IP` spoofing by only inspecting forwarded
 * headers when the immediate TCP peer belongs to configured trusted proxy subnets/hops.
 */

import { isAnyCidrMatch, normalizeIp } from './ip-network.helper';

const LOOPBACK_CIDRS = ['127.0.0.0/8', '::1/128'];
const LINKLOCAL_CIDRS = ['169.254.0.0/16', 'fe80::/10'];
const UNIQUELOCAL_CIDRS = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7'];

export interface TrustedProxyPolicy {
  mode: 'disabled' | 'all' | 'hops' | 'cidrs';
  hops?: number;
  trustedCidrs: string[];
  raw: string;
}

export interface ResolvedClientNetwork {
  clientIp: string;
  ipVersion: 4 | 6;
  rawRemoteAddress: string;
  trustedProxyHop: boolean;
}

export interface HonestDeviceTelemetry {
  userAgent: string;
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'bot' | 'unknown';
  osName: string;
  osVersion: string | null;
  browserName: string;
  browserVersion: string | null;
  deviceLabel: string;
  countryCode: string | null;
  countryName: string | null;
  region: string | null;
  city: string | null;
}

/** Parses `TRUST_PROXY` env setting into an enforceable proxy trust policy. */
export function parseTrustProxyConfig(rawValue?: string): TrustedProxyPolicy {
  const raw = (rawValue || 'false').trim();
  const lower = raw.toLowerCase();

  if (!lower || lower === 'false' || lower === '0' || lower === 'off' || lower === 'no') {
    return { mode: 'disabled', trustedCidrs: [], raw: 'false' };
  }
  if (lower === 'true' || lower === 'yes' || lower === 'on') {
    return { mode: 'all', trustedCidrs: [], raw: 'true' };
  }
  if (/^\d+$/.test(lower)) {
    const hops = Math.max(1, Math.min(20, parseInt(lower, 10)));
    return { mode: 'hops', hops, trustedCidrs: [], raw: String(hops) };
  }

  const expanded: string[] = [];
  for (const token of raw.split(',').map((t) => t.trim()).filter(Boolean)) {
    const k = token.toLowerCase();
    if (k === 'loopback') expanded.push(...LOOPBACK_CIDRS);
    else if (k === 'linklocal') expanded.push(...LINKLOCAL_CIDRS);
    else if (k === 'uniquelocal') expanded.push(...UNIQUELOCAL_CIDRS);
    else expanded.push(token);
  }

  return expanded.length > 0
    ? { mode: 'cidrs', trustedCidrs: expanded, raw }
    : { mode: 'disabled', trustedCidrs: [], raw: 'false' };
}

/** Converts `TRUST_PROXY` config into Express `app.set('trust proxy', ...)` value. */
export function toExpressTrustProxySetting(rawValue?: string): boolean | number | string | string[] {
  const policy = parseTrustProxyConfig(rawValue);
  if (policy.mode === 'disabled') return false;
  if (policy.mode === 'all') return true;
  if (policy.mode === 'hops') return policy.hops || 1;
  return policy.raw;
}

/**
 * Resolves the real client IP securely from direct socket peer + trusted forwarded headers.
 * Spoofed headers sent by untrusted peers are unconditionally discarded.
 */
export function resolveClientNetwork(
  socketRemoteAddress: string | undefined,
  headers: Record<string, string | string[] | undefined>,
  trustProxyRaw?: string,
): ResolvedClientNetwork {
  const policy = parseTrustProxyConfig(trustProxyRaw);
  const peerIp = normalizeIp(socketRemoteAddress) || '127.0.0.1';
  const peerVersion: 4 | 6 = peerIp.includes(':') ? 6 : 4;

  if (policy.mode === 'disabled') {
    return {
      clientIp: peerIp,
      ipVersion: peerVersion,
      rawRemoteAddress: peerIp,
      trustedProxyHop: false,
    };
  }

  if (policy.mode === 'cidrs' && !isAnyCidrMatch(peerIp, policy.trustedCidrs)) {
    // Immediate TCP peer is NOT a trusted proxy — ignore attacker-controlled XFF / X-Real-IP
    return {
      clientIp: peerIp,
      ipVersion: peerVersion,
      rawRemoteAddress: peerIp,
      trustedProxyHop: false,
    };
  }

  const xffRaw = headers['x-forwarded-for'];
  const xffStr = Array.isArray(xffRaw) ? xffRaw.join(',') : xffRaw;
  const hops = (xffStr || '')
    .split(',')
    .map((h) => normalizeIp(h))
    .filter((ip): ip is string => Boolean(ip));

  let resolvedIp: string | null = null;
  if (hops.length > 0) {
    if (policy.mode === 'cidrs') {
      // Walk right-to-left skipping known internal proxies until the first real client hop
      for (let i = hops.length - 1; i >= 0; i -= 1) {
        if (!isAnyCidrMatch(hops[i], policy.trustedCidrs)) {
          resolvedIp = hops[i];
          break;
        }
      }
      if (!resolvedIp) {
        resolvedIp = hops[0];
      }
    } else if (policy.mode === 'hops') {
      const idx = Math.max(0, hops.length - (policy.hops || 1));
      resolvedIp = hops[idx];
    } else {
      resolvedIp = hops[0];
    }
  } else {
    const xRealRaw = headers['x-real-ip'];
    const xRealIp = normalizeIp(Array.isArray(xRealRaw) ? xRealRaw[0] : xRealRaw);
    if (xRealIp) {
      resolvedIp = xRealIp;
    }
  }

  const finalIp = resolvedIp || peerIp;
  return {
    clientIp: finalIp,
    ipVersion: finalIp.includes(':') ? 6 : 4,
    rawRemoteAddress: peerIp,
    trustedProxyHop: true,
  };
}

function pickHeader(headers: Record<string, string | string[] | undefined>, key: string): string | null {
  const val = headers[key];
  const str = Array.isArray(val) ? val[0] : val;
  return typeof str === 'string' && str.trim() ? str.trim().slice(0, 128) : null;
}

/**
 * Extracts honest browser/OS/device telemetry from User-Agent without fabricating hardware IDs.
 * Edge GeoIP headers are only accepted when the request traversed a verified trusted proxy.
 */
export function parseClientTelemetry(
  headers: Record<string, string | string[] | undefined>,
  trustedProxyHop: boolean,
): HonestDeviceTelemetry {
  const ua = (pickHeader(headers, 'user-agent') || '').slice(0, 512);
  const lowerUa = ua.toLowerCase();

  let deviceType: HonestDeviceTelemetry['deviceType'] = 'unknown';
  if (!ua) {
    deviceType = 'unknown';
  } else if (/bot|crawler|spider|curl|postman|insomnia|httpie/i.test(ua)) {
    deviceType = 'bot';
  } else if (/ipad|tablet|playbook|silk/i.test(lowerUa) || (/android/i.test(lowerUa) && !/mobile/i.test(lowerUa))) {
    deviceType = 'tablet';
  } else if (/mobile|iphone|ipod|android/i.test(lowerUa)) {
    deviceType = 'mobile';
  } else {
    deviceType = 'desktop';
  }

  let osName = 'Unknown OS';
  let osVersion: string | null = null;
  if (/Windows NT 10\.0/i.test(ua)) {
    osName = 'Windows';
    osVersion = '10/11';
  } else if (/Mac OS X ([0-9_]+)/i.test(ua)) {
    osName = 'macOS';
    osVersion = ua.match(/Mac OS X ([0-9_]+)/i)?.[1]?.replace(/_/g, '.') || null;
  } else if (/Android ([0-9.]+)/i.test(ua)) {
    osName = 'Android';
    osVersion = ua.match(/Android ([0-9.]+)/i)?.[1] || null;
  } else if (/(iPhone|iPad).*OS ([0-9_]+)/i.test(ua)) {
    osName = 'iOS';
    osVersion = ua.match(/OS ([0-9_]+)/i)?.[1]?.replace(/_/g, '.') || null;
  } else if (/Linux/i.test(ua)) {
    osName = 'Linux';
  }

  let browserName = 'Unknown Client';
  let browserVersion: string | null = null;
  if (/Edg\/([0-9.]+)/i.test(ua)) {
    browserName = 'Edge';
    browserVersion = ua.match(/Edg\/([0-9.]+)/i)?.[1] || null;
  } else if (/OPR\/([0-9.]+)/i.test(ua)) {
    browserName = 'Opera';
    browserVersion = ua.match(/OPR\/([0-9.]+)/i)?.[1] || null;
  } else if (/Chrome\/([0-9.]+)/i.test(ua) && !/Chromium/i.test(ua)) {
    browserName = 'Chrome';
    browserVersion = ua.match(/Chrome\/([0-9.]+)/i)?.[1] || null;
  } else if (/Firefox\/([0-9.]+)/i.test(ua)) {
    browserName = 'Firefox';
    browserVersion = ua.match(/Firefox\/([0-9.]+)/i)?.[1] || null;
  } else if (/Version\/([0-9.]+).*Safari/i.test(ua)) {
    browserName = 'Safari';
    browserVersion = ua.match(/Version\/([0-9.]+)/i)?.[1] || null;
  } else if (/curl\/([0-9.]+)/i.test(ua)) {
    browserName = 'curl';
    browserVersion = ua.match(/curl\/([0-9.]+)/i)?.[1] || null;
  }

  const deviceLabel = `${browserName}${browserVersion ? ` ${browserVersion.split('.')[0]}` : ''} on ${osName}`;

  const rawCountry = trustedProxyHop
    ? (pickHeader(headers, 'cf-ipcountry') || pickHeader(headers, 'x-geo-country'))
    : null;
  const countryCode = rawCountry && rawCountry !== 'XX' && rawCountry.length <= 8
    ? rawCountry.toUpperCase()
    : null;
  const region = trustedProxyHop ? pickHeader(headers, 'x-geo-region') : null;
  const city = trustedProxyHop ? pickHeader(headers, 'x-geo-city') : null;

  return {
    userAgent: ua,
    deviceType,
    osName,
    osVersion,
    browserName,
    browserVersion,
    deviceLabel,
    countryCode,
    countryName: null,
    region,
    city,
  };
}
