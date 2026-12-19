# Enterprise IP Access Control & Proxy Deployment Guide

This guide documents production deployment, reverse-proxy trust configuration, anti-lockout safeguards, and recovery operations for Elovira's **Enterprise IP Access Control & Security Management** system.

---

## 1. Zero-Spoof Client IP Detection (`TRUST_PROXY`)

Elovira resolves the authoritative client IP inside `RequestContextMiddleware` using [`resolveClientNetwork`](../../apps/api/src/common/utils/trusted-proxy-ip.helper.ts) and configures Express (`app.set('trust proxy', ...)`) via [`toExpressTrustProxySetting`](../../apps/api/src/common/utils/trusted-proxy-ip.helper.ts) so rate-limiters (`ThrottlerGuard`), audit logs, login telemetry, sessions, and `NetworkAccessGuard` evaluate the **same real IP**.

### Anti-Spoofing Guarantee
- When `TRUST_PROXY=false`, `X-Forwarded-For` and `X-Real-IP` headers are **unconditionally ignored**.
- When `TRUST_PROXY` lists CIDR subnets/presets (e.g., `loopback,uniquelocal`), Elovira first verifies that the **immediate TCP socket peer** matches one of those trusted CIDRs. If an untrusted client connects directly and injects a forged `X-Forwarded-For: 1.2.3.4`, the forged header is discarded and the real socket peer IP is used.
- When the immediate TCP peer is a trusted proxy, Elovira walks `X-Forwarded-For` **right-to-left**, skipping trusted proxy hops until it reaches the first non-proxy client hop.

### Recommended `TRUST_PROXY` Values by Deployment Topology

| Deployment Topology | `TRUST_PROXY` Setting | Proxy Header Requirement |
|---|---|---|
| Direct Node / LAN VM (no reverse proxy) | `false` | None (headers ignored) |
| Docker Compose (`apps/web` Nginx -> `api:3000`) | `loopback,uniquelocal` | Already configured in [`apps/web/nginx.conf`](../../apps/web/nginx.conf) (`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`) |
| Single Nginx / Caddy on same host | `loopback` | Reverse proxy sets `X-Forwarded-For` and `X-Real-IP` |
| On-Prem Load Balancer / HAProxy / Traefik | `10.0.0.0/8,172.16.0.0/12` (exact LB subnet) or hop count `1` | Overwrite or append `X-Forwarded-For` at ingress |
| External Reverse Proxy + Internal Nginx (`2` hops) | Exact proxy CIDRs or `2` | Both layers append `X-Forwarded-For` |

> [!CAUTION]
> Never set `TRUST_PROXY=true` in production unless traffic at TCP port `3000` is strictly firewalled at the host/network layer so only your reverse proxy can connect.

---

## 2. Safeguards Against Lockout & False Clinic-Wide Blocks

Clinic workstations frequently sit behind NAT, hospital/clinic Wi-Fi gateways, or VPN concentrators where dozens of clinicians share one public IPv4 address.

### A. Shared Clinic Network Warning
- Creating a `tenant`, `application`, or `branch` block executes [`SecurityCenterService.previewIpImpact`](../../apps/api/src/modules/security-ops/services/security-center.service.ts).
- If `affectedUsersCount >= 2`, the backend rejects unconfirmed blocks with `400 SHARED_NETWORK_CONFIRMATION_REQUIRED` and returns the affected staff sample (`affectedUsersSample`).
- Administrators must review the impact and confirm `confirmSharedNetworkBlock: true` (or use `scope: "user"` / account suspension in the User Security Profile drawer instead).

### B. Administrator Self-Lockout Prevention
- When `prevent_admin_lockout = true` in `security_global_settings`:
  - Blocking your own current management IP/CIDR without an active higher-priority allow rule fails with `400 ADMIN_LOCKOUT_PREVENTED`.
  - Enabling **Allowlist-Only Mode** (`enforce_allowlist = true`) requires an active `allow` rule / trusted clinic network covering your current non-loopback IP, preventing accidental tenant-wide self-lockout.

---

## 3. Honest Device Telemetry & Conditional Access

- **Browser / OS Telemetry:** Derived strictly from `User-Agent` and normalized device registration cookies (`elovira_device_id`, `HttpOnly`, `SameSite=Lax`). Elovira never fabricates hardware MAC addresses or browser canvas fingerprints.
- **Approximate Edge GeoIP:** Edge location headers (`cf-ipcountry`, `x-vercel-ip-*`, `x-geoip-*`) are recorded only when `trustedProxyHop === true`.
- **Automated Threat Detection:** Configurable detection rules in `security_detection_rules` default to `auto_block_enabled = false` to prevent NAT false-positive lockouts. Administrators investigate flagged events in **Administration -> Security -> Suspicious Activity** before taking manual action.

---

## 4. Database Schema & Enforcement Lifecycle

Migration [`100_enterprise_ip_access_control.sql`](../../apps/api/src/infrastructure/database/migrations/100_enterprise_ip_access_control.sql) provisions:
- PostgreSQL `INET`/`CIDR` indexing (including GIST operator-class `inet_ops` on `ip_rules.cidr`) for fast single-IP and range matching.
- Multi-tenant RLS policies and `app_user` privileges for `user_login_events`, `security_global_settings`, `security_access_policies`, `security_detection_rules`, `security_events`, and `user_account_restrictions`.
- Global enforcement via `NetworkAccessGuard` (`APP_GUARD`) covering HTTP endpoints and `TeleconsultationSignalingGateway` WebSocket handshakes, plus IAM lifecycle hooks (session revocation upon suspension/deactivation/password change).

### HTTP Status & Error Codes
- `403 IP_BLOCKED` — Client IP matches an active block rule or is denied by a conditional policy.
- `403 ALLOWLIST_REQUIRED` — Organization `enforce_allowlist` is enabled and IP is not registered in an active allow/trusted network rule.
- `403 ACCOUNT_SUSPENDED` — User account is suspended, locked, or deactivated (independent of source IP).
- `423 PASSWORD_RESET_REQUIRED` — User must change their password before accessing clinical/admin modules (`@AllowWhenPasswordResetRequired` routes remain reachable for recovery/logout).

---

## 5. Emergency CLI Recovery Procedure

If an administrator permanently blocks an essential office IP after disabling `prevent_admin_lockout` or misconfigures `enforce_allowlist`, recover directly via PostgreSQL:

```sql
-- 1. Deactivate blocking IP rules for the affected IP/CIDR
UPDATE ip_rules
SET status = 'unblocked',
    is_active = false,
    unblocked_at = NOW(),
    unblock_reason = 'Emergency CLI recovery'
WHERE action = 'block'
  AND status = 'active'
  AND cidr >>= 'YOUR_PUBLIC_IP'::inet;

-- 2. Or disable Allowlist-Only mode for the tenant
UPDATE security_global_settings
SET enforce_allowlist = false,
    updated_at = NOW()
WHERE tenant_id = 'system';
```
