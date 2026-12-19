/**
 * @fileoverview RFC-Compliant IPv4 / IPv6 & CIDR Matching Utilities
 * @module common/utils/ip-network.helper
 * @description
 * Normalizes raw socket or proxy IP strings (unwrapping IPv4-mapped IPv6 addresses),
 * validates single IPs and CIDR prefixes, and evaluates exact bitwise subnet containment
 * without external dependencies.
 */

import * as net from 'net';

export interface ParsedCidr {
  raw: string;
  address: string;
  prefix: number;
  version: 4 | 6;
  canonicalCidr: string;
  isRange: boolean;
}

const IPV4_BITS = 32n;
const IPV6_BITS = 128n;

/**
 * Normalizes a candidate IP string: removes brackets, IPv6 zone IDs,
 * IPv4 ports, and unwraps `::ffff:x.x.x.x` mapped addresses.
 */
export function normalizeIp(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let candidate = raw.trim();
  if (!candidate) return null;

  // Strip surrounding brackets, e.g. [::1] or [2001:db8::1]:443
  if (candidate.startsWith('[')) {
    const closeIdx = candidate.indexOf(']');
    if (closeIdx > 1) {
      candidate = candidate.slice(1, closeIdx);
    }
  }

  // Strip IPv6 zone identifier, e.g. fe80::1%eth0
  const zoneIdx = candidate.indexOf('%');
  if (zoneIdx > 0) {
    candidate = candidate.slice(0, zoneIdx);
  }

  // Strip port suffix from IPv4 host:port (never from pure IPv6)
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(candidate)) {
    candidate = candidate.slice(0, candidate.lastIndexOf(':'));
  }

  // Unwrap IPv4-mapped IPv6 addresses (case-insensitive)
  const lower = candidate.toLowerCase();
  if (lower.startsWith('::ffff:')) {
    const tail = candidate.slice(7);
    if (net.isIPv4(tail)) {
      return tail;
    }
  }

  if (lower === '::1') return '::1';
  const ipType = net.isIP(candidate);
  if (ipType === 4) return candidate;
  if (ipType === 6) return lower;
  return null;
}

/** Returns 4, 6, or null for normalized/raw IP strings. */
export function getIpVersion(rawIp: string): 4 | 6 | null {
  const normalized = normalizeIp(rawIp);
  if (!normalized) return null;
  const v = net.isIP(normalized);
  return v === 4 || v === 6 ? v : null;
}

/** Converts normalized IPv4 address into 32-bit BigInt. */
function ipv4ToBigInt(ip: string): bigint {
  const parts = ip.split('.').map((octet) => Number(octet));
  return (
    (BigInt(parts[0]) << 24n) |
    (BigInt(parts[1]) << 16n) |
    (BigInt(parts[2]) << 8n) |
    BigInt(parts[3])
  );
}

/** Expands canonical or compressed IPv6 address into 128-bit BigInt. */
function ipv6ToBigInt(ip: string): bigint {
  let target = ip.toLowerCase();
  // Handle embedded IPv4 in last 32 bits if present
  const lastColon = target.lastIndexOf(':');
  if (lastColon !== -1 && target.slice(lastColon + 1).includes('.')) {
    const v4Big = ipv4ToBigInt(target.slice(lastColon + 1));
    const hi = ((v4Big >> 16n) & 0xffffn).toString(16);
    const lo = (v4Big & 0xffffn).toString(16);
    target = `${target.slice(0, lastColon)}:${hi}:${lo}`;
  }

  const sides = target.split('::');
  if (sides.length > 2) {
    throw new Error(`Invalid IPv6 address: ${ip}`);
  }
  const left = sides[0] ? sides[0].split(':').filter(Boolean) : [];
  const right = sides.length === 2 && sides[1] ? sides[1].split(':').filter(Boolean) : [];
  const fillCount = Math.max(0, 8 - left.length - right.length);
  const groups = [...left, ...Array(fillCount).fill('0'), ...right];

  let result = 0n;
  for (const grp of groups) {
    result = (result << 16n) | BigInt(parseInt(grp, 16) || 0);
  }
  return result;
}

function ipToBigInt(ip: string, version: 4 | 6): bigint {
  return version === 4 ? ipv4ToBigInt(ip) : ipv6ToBigInt(ip);
}

function bigIntToMaskedNetwork(value: bigint, prefix: number, version: 4 | 6): string {
  const totalBits = version === 4 ? IPV4_BITS : IPV6_BITS;
  const shift = totalBits - BigInt(prefix);
  const masked = prefix === 0 ? 0n : (value >> shift) << shift;

  if (version === 4) {
    return [
      Number((masked >> 24n) & 0xffn),
      Number((masked >> 16n) & 0xffn),
      Number((masked >> 8n) & 0xffn),
      Number(masked & 0xffn),
    ].join('.');
  }

  const groups: string[] = [];
  for (let i = 7; i >= 0; i -= 1) {
    groups.push(Number((masked >> BigInt(i * 16)) & 0xffffn).toString(16));
  }
  return groups.join(':');
}

/** Parses and canonicalizes either a single IP or CIDR range string. */
export function parseIpOrCidr(raw: unknown): ParsedCidr | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const slashIdx = trimmed.indexOf('/');
  if (slashIdx === -1) {
    const address = normalizeIp(trimmed);
    if (!address) return null;
    const version = net.isIP(address) as 4 | 6;
    const maxPrefix = version === 4 ? 32 : 128;
    return {
      raw: trimmed,
      address,
      prefix: maxPrefix,
      version,
      canonicalCidr: `${address}/${maxPrefix}`,
      isRange: false,
    };
  }

  const rawIp = trimmed.slice(0, slashIdx);
  const rawPrefix = trimmed.slice(slashIdx + 1);
  if (!/^\d{1,3}$/.test(rawPrefix)) return null;

  const address = normalizeIp(rawIp);
  if (!address) return null;

  const version = net.isIP(address) as 4 | 6;
  const maxPrefix = version === 4 ? 32 : 128;
  const prefix = Number(rawPrefix);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > maxPrefix) {
    return null;
  }

  const maskedNet = bigIntToMaskedNetwork(ipToBigInt(address, version), prefix, version);
  return {
    raw: trimmed,
    address,
    prefix,
    version,
    canonicalCidr: `${maskedNet}/${prefix}`,
    isRange: prefix < maxPrefix,
  };
}

/** Evaluates bitwise CIDR containment between a client IP and an IP/CIDR rule. */
export function ipMatchesCidr(clientIpRaw: string, cidrOrIpRaw: string): boolean {
  const clientIp = normalizeIp(clientIpRaw);
  if (!clientIp) return false;
  const clientVersion = net.isIP(clientIp);
  if (clientVersion !== 4 && clientVersion !== 6) return false;

  const parsedRule = parseIpOrCidr(cidrOrIpRaw);
  if (!parsedRule || parsedRule.version !== clientVersion) {
    return false;
  }

  const totalBits = clientVersion === 4 ? IPV4_BITS : IPV6_BITS;
  const shift = totalBits - BigInt(parsedRule.prefix);
  if (parsedRule.prefix === 0) return true;

  const clientVal = ipToBigInt(clientIp, clientVersion) >> shift;
  const ruleVal = ipToBigInt(parsedRule.address, parsedRule.version) >> shift;
  return clientVal === ruleVal;
}

/** Returns true if client IP matches at least one IP or CIDR in the list. */
export function isAnyCidrMatch(clientIp: string, cidrs: readonly string[]): boolean {
  for (const cidr of cidrs) {
    if (ipMatchesCidr(clientIp, cidr)) return true;
  }
  return false;
}
