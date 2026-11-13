# Recommended Next Steps — Phase 0 → 0.5

Sequenced by the roadmap the user defined (§8): P0 source/security protection → P1 consolidation → P2 IAM/tenancy/persistence/dedup → P3 API integration → P4 healthcare capabilities → P5 hardening. This file maps *concrete next actions* to that roadmap; the 12 consolidation plans in `docs/architecture/consolidation/` carry the detail.

> No implementation has started. Nothing below has been executed against a DB, git remote, or deployment. Every step requires the user's approval before the corresponding mutation.

## P0 — Source-code & security protection (do first, parallel tracks)

Track 1 — Version control without leaking (details: `git-migration-plan.md`):
1. Pre-define `.gitignore` + exclude list for `backend/` and `react-preclinic/` (add `.tanstack/`, `scratch/`, `storage/`, `dist/`, `node_modules/`, `.env*`).
2. **Do not** `git init` the standalone folders in place. Instead stage their contents onto a new branch `feat/consolidate-primary-sources` in the canonical `elovira` repo, with the exclude list applied. Verify no secrets/dumps enter the staged tree.
3. Keep `origin/main` untouched (no rewrite, no delete). `origin/develop` was **removed 2026-11-09 and is skipped** — it is not a source; a stale local ref may resolve in git cache but must not be relied on or staged from.

Track 2 — Secret containment & rotation (`secret-rotation-plan.md`):
4. Inventory every hardcoded/real-looking credential (TD-03/04/05): prod JWT secret in `.env.docker`+compose+`token.service.ts:77`; `app_user_secure_pass_2026` in `.env.example`; `postgres`/`minioadmin` in compose/env.
5. Decide rotation targets; make startup **fail closed** when a production secret is missing (drop the code fallback); move values out of committed files.
6. Confirm `raorohit22/elovira-cms` privacy; if public, rotate anything that ever touched it.

Track 3 — Tenant-isolation stop-gap (`tenant-isolation-remediation-plan.md`):
7. Enumerate the 64 `x-tenant-id` call sites (done: 7 pattern variants) + the jobs/`RequestContext` inherit path.
8. Add a **validation-only guard** that cross-checks any client-supplied tenant against the authenticated user's memberships, rejecting mismatches (fail closed) — *before* the full membership-only refactor in P2. No broad automated replacement yet (user rule §4A).

Track 4 — Tooling & dumps:
9. Delete/quarantine `scripts/write-file.js` (TD-06).
10. Exempt `backend/storage/**` and any `.env*` from version control; never commit DB dumps (TD-07).

**P0 exit criteria (measurable):** canonical repo branch contains both primary codebases with **zero** `.env`/`.sql`-dump/credential files in the tree; a secret grep over the staged tree returns nothing; the tenant guard rejects a mismatched `x-tenant-id` in a regression test.

## P1 — Repository consolidation & architecture decisions (`repository-consolidation-plan.md`, `dependency-conflict-report.md`, `git-migration-plan.md`)

11. Resolve the fork-in-road (TD-31): **author the pnpm-workspace monorepo layout fresh** (the removed develop shape only informs it); move backend depth into `apps/api`; keep Preclinic UI as `apps/web`; **author** the `api-client`/auth store/`contracts` fresh (design intent re-implemented, nothing pulled from develop).
12. Standardize tooling: pnpm everywhere, one TS base, strict-on rollout plan, ESLint/Prettier bases in `packages/config`.
13. Bring up the consolidated CI: lint + typecheck + unit + **live-DB e2e** (Postgres+Redis services) + coverage gate + dependency audit + security scan (**author 4 fresh workflows** — `ci`, `security-scan`, `docker-build`, `pull-request` — re-using the gate intent of the now-removed develop set + folding in the backend's single inactive one; add the missing gates).
14. Refresh stale docs (module counts, test claims) to match verified reality.

**P1 exit:** one buildable, CI-green monorepo; no duplicate top-level backends; contract package consumed by both apps.

## P2 — IAM, tenancy, persistence, domain dedup (`domain-deduplication-plan.md`, `database-consolidation-plan.md`, `authentication-remediation-plan.md`)

15. Implement server-side `UserTenantMembership` tenant resolution (replace the header model end-to-end; remove the 64 call sites + jobs inherit).
16. Persist IAM users/roles authoritatively in Postgres (kill the in-memory Map as source of truth); add refresh-token flow.
17. Least-privilege DB roles (`app_user`/`migration_user`/`admin_user`); remove `bypass_rls` from the app data path; add a non-superuser app role so RLS actually binds.
18. Deduplicate the 7 domains (inventory, GL/billing, pharmacy, patients/EHR, lab, HR, notifications): name an authoritative implementation per domain, write a one-direction data migration, retire the copies. Break the god-repositories.
19. Enable `strict` TS (per-module rollout).

**P2 exit:** a staff-role user cannot read another tenant's rows even by setting a hostile header (proven by e2e); restarts do not lose logins; one table family per deduplicated domain; `strict` on with no new null-safety regressions.

## P3 — Frontend/backend API integration

20. Generate the API client from `packages/contracts`; wire `@tanstack/react-query` (already a dep, now actually used); replace the mock `clinicalData.ts` sources with the real client per feature.
21. Build the auth UI (login/refresh/logout/route guards) on a freshly authored `useAuthStore` (zustand) pattern (the design intent the removed develop branch documented, re-implemented from scratch); enforce role gating.
22. Add route/page/auth tests.

**P3 exit:** every major role dashboard reads live data; unauthorized routes are blocked; 0 mock-only pages remain in the in-scope feature set.

## P4 — Core healthcare business capabilities

23. Only now: build/strengthen clinical + hospital workflows (appointments, EHR, pharmacy, lab, billing) on the deduplicated domain layer, with the contracts keeping the UI honest. (Out of Phase 0/0.5 scope — user rule §6.)

## P5 — Infrastructure & hardening

24. Real streaming replication (replace the fake "replica"), observability (tracing + metrics + log shipping + alerting), backup/restore drill + retention, optional durable pub/sub / K8s *only if* multi-pod durability requires it (TD-23/35/38).

**P5 exit:** MTTR for a primary-DB failure is demonstrated; a restore drill succeeds; a dashboards-for-health view exists.

## Immediate decision queue (must come from the user before P0)

1. Approve the **12 consolidation plans** in `docs/architecture/consolidation/` (this phase).
2. Confirm `raorohit22/elovira-cms` is **private** (secret-exposure severity depends on it).
3. Pick the **auth model** (the access/refresh + `UserTenantMembership` model, re-authored fresh, vs the primary's single hand-rolled token) — RECOMMENDATION: the membership model, re-authored.
4. Approve **P0 Track 1** (stage code onto the canonical repo) and **Track 3** (tenant validation guard) as the first two mutations.
5. Name the **7 authoritative domains** for dedup (P2) — or approve the recommended table.

## What NOT to do yet (explicit)

- No feature development (§6). No broad tenant-header replacement before P2 membership model. No `git init` inside the standalone folders. No push/merge/branch-delete/force-push. No dropping of the in-memory fallbacks or RLS policies before P2 plans are approved. No K8s/queue introduction. No rewriting `origin/main` history. No restoring or reusing the removed develop branch (a stale local ref is not to be relied on).
