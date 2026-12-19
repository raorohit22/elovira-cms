/**
 * @fileoverview Client-Side IPv4 / IPv6 / CIDR Validation & Formatting Helpers
 * @module features/security/utils/ip-validation
 */

import type { IpRuleItem } from '../types/security';

const IPV4_PART = '(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const IPV4_RE = new RegExp(`^${IPV4_PART}(\\.${IPV4_PART}){3}$`);
const IPV6_RE = /^[0-9a-fA-F:]+$/;

export function isValidClientIp(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  if (IPV4_RE.test(val)) return true;
  if (val.includes(':') && IPV6_RE.test(val) && val.split(':').length >= 3 && val.split(':').length <= 8) {
    return true;
  }
  return false;
}

export function isValidIpOrCidrInput(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  const slashIdx = val.indexOf('/');
  if (slashIdx === -1) return isValidClientIp(val);

  const ip = val.slice(0, slashIdx);
  const prefixStr = val.slice(slashIdx + 1);
  if (!/^\d{1,3}$/.test(prefixStr)) return false;
  const prefix = Number(prefixStr);
  if (IPV4_RE.test(ip)) return prefix >= 0 && prefix <= 32;
  if (isValidClientIp(ip)) return prefix >= 0 && prefix <= 128;
  return false;
}

export function formatSecurityTimestamp(iso?: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

/** Builds searchable plain-text summary so DataTable search filters by matched user name or email. */
export function getIpRuleUsersSearchText(rule: IpRuleItem): string {
  const parts: string[] = [];
  if (rule.targetUser) {
    parts.push(rule.targetUser.fullName, rule.targetUser.email);
  }
  for (const u of rule.associatedUsers || []) {
    parts.push(u.fullName, u.email);
  }
  return parts.join(' ');
}
