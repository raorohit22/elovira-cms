# Migration Risk Register

Consolidated risk ledger for the P0→P5 consolidation. Each risk: ID · migration/phase · likelihood (L/M/H) · impact (Low/Med/High/Crit) · trigger/indicator · mitigation · owner-plan · residual risk after mitigation. Likelihood/impact are *estimates* (RECOMMENDATION-grade, not measured); likelihood of data-loss or secret-leak risks is H by construction.

## 1. Version-control & secrets (P0)

| ID | Migration | L | I | Mitigation | Owner plan | Residual |
|---|---|---|---|---|---|---|
| MR-01 | Staging code into canonical repo | H | **Crit** (secrets/dumps committed) | Pre-defined root `.gitignore` + gitleaks/secret-scan gate **before** staging; `git ls-files \| grep` exclusion check (§git-migration §6); scan on a copy not live dirs | `git-migration-plan.md`, `secret-rotation-plan.md` | Low (detection at gate) |
| MR-02 | JWT secret rotation pre-launch | M | High | Fail-closed bootstrap (no prod fallback); rotate CR-1 with re-login window; test that unset-prod-secret aborts boot | `secret-rotation-plan.md` §2 | Low |
| MR-03 | Pushing to a possibly-public remote | M | **Crit** (public secret exposure) | Confirm repo privacy **before** push; if public, rotate ALL CR-* first; push branch only, gated step | `git-migration-plan.md` §5 | Low (held back until confirmed) |
| MR-04 | Accidental `git init` inside standalone dirs | L | High | Plan explicitly forbids it; staging uses content-copy onto the branch; standalone dirs stay read-only | `git-migration-plan.md` | Low |

## 2. Consolidation build integrity (P1)

| ID | Migration | L | I | Mitigation | Owner plan | Residual |
|---|---|---|---|---|---|---|
| MR-05 | ~~Two `apps/api` / `apps/web` name collisions on the branch~~ — **Moot after develop removal** | M | Med | No collision: the Preclinic app is the sole owner of `apps/web` and the backend the sole owner of `apps/api` (develop kernel/web is gone with the removed branch); `provenance.md` documents the single lineage | `repository-consolidation-plan.md` M1/M2 | Closed |
| MR-06 | npm→pnpm lockfile regen for the frontend drifts deps | M | Med | Pin existing `package.json` ranges; diff regenerated lockfile; block on any major-version bump; CI typecheck catches breakage | `dependency-conflict-report.md` §4 | Low |
| MR-07 | Nest 10.3→10.4 and uuid 9→11 regressions | M | Med | CI typecheck + full jest suite on the consolidation branch; revert per-dep if red | `dependency-conflict-report.md` §4 watch items | Low |
| MR-08 | A non-86 schema set accidentally applied instead of the 86-migration set | L | High | 86 set is the sole applied path (staged from `backend/`); there is no competing schema source (the 2-file develop set is gone with the removed branch — nothing to archive); compose initdb-mount removed | `database-consolidation-plan.md` §1 | Low |
| MR-09 | Cross-tier import boundary re-introduces duplication after move | M | Med | `import/no-restricted-paths` ESLint rule enforces tier boundaries; CI lint gate | `architecture-observations.md` §4.1 | Med |

## 3. Security remediation (P0/P2)

| ID | Migration | L | I | Mitigation | Owner plan | Residual |
|---|---|---|---|---|---|---|
| MR-10 | P0 tenant guard has a false negative (lets a spoof through) | M | **Crit** (cross-tenant read) | Guard repins ALS to server-derived tenant *after* the equality check (hostile value never reaches `DatabaseService`); RLS `FORCE` on `app_user` is the independent backstop; hostile-header e2e required before merge | `tenant-isolation-remediation-plan.md` §2/§4 | Low (defense in depth) |
| MR-11 | Removing `x-tenant-id` header breaks legitimate multi-tenant switching | M | Med | Accept-but-ignore deprecation window (one release); switching moves to the authorized membership endpoint; UI sends only server-authorized tenant | `tenant-isolation-remediation-plan.md` §3, §7 | Low |
| MR-12 | IAM PG-authority flip strands dev flows that need the in-memory Map | M | Med | `IAM_PG_AUTHORITY` on/off flag for a one-release window; in-memory retained as read-through cache only; flip+verify then delete | `authentication-remediation-plan.md` §5 | Low |
| MR-13 | HIS RBAC backfill (42 controllers) mis-grants a permission | M | High | Follow existing `domain:*` strings; per-module e2e before merge; fail-closed default means a missing annotation = 403 (safe direction) | `authentication-remediation-plan.md` Stage 2.6 | Low (fail-closed) |
| MR-14 | Making `bypass_rls` app-unreachable breaks the migration runner | L | High | Runner/seeder use `migration_user` (which retains the flag); `app_user` cannot set it; the flag is NOT dropped (kept, just inert for the app role) | `database-consolidation-plan.md` §2 | Low |

## 4. Data & persistence (P2)

| ID | Migration | L | I | Mitigation | Owner plan | Residual |
|---|---|---|---|---|---|---|
| MR-15 | Family-merge backfill loses or corrupts data | M | **High** | One-directional, idempotent, tenant-scoped, checksummed; source set read-only post-merge; row-count+checksum parity e2e; forward-only after read-only | `domain-deduplication-plan.md` §1/§7 | Low |
| MR-16 | A "thinner" authority is chosen and business rules are lost | M | High | Authority picks favor the *deeper* VERIFIED implementation; each domain has a reviewable ADR; no auto-merge (user rule §5) | `domain-deduplication-plan.md` §0/§4 | Med (manual review) |
| MR-17 | Removing in-memory fallbacks breaks unit tests that rely on them | M | Med | Introduce an explicit `TEST_ONLY` injection seam for unit tests; prod refuses to boot without `DATABASE_URL`; codestyle grep-gate blocks new `@Optional()` write paths | `database-consolidation-plan.md` §3/§6.5 | Low |
| MR-18 | God-repository split (`HisRepository` 7,927 L) introduces regressions | M | High | Split per-domain incrementally with existing spec coverage per slice; e2e per slice; no big-bang rewrite | `domain-deduplication-plan.md` §7 (TD-21) | Med |
| MR-19 | Multi-pod: in-memory event bus drops cross-pod events | M | Med | P2 makes PG the authority; durable pub/sub deferred to P5 only when multi-pod is actually deployed; document the limitation until then | `technical-debt-register.md` TD-35 | Med (until P5) |

## 5. API integration (P3)

| ID | Migration | L | I | Mitigation | Owner plan | Residual |
|---|---|---|---|---|---|---|
| MR-20 | Generated client + TanStack Query mismatch with the hand-built UI data shapes | M | Med | `packages/contracts` (Zod) is the single shape source; UI migrates per-feature; the mock `clinicalData.ts` generators remain only for the data-table demo pages | `frontend-migration-plan.md` §3 | Low |
| MR-21 | Auth store wiring breaks existing login page shells | L | Med | Preclinic presentational login views are kept; only the (absent) handler layer is added; smoke test on `LoginPage` submit | `frontend-migration-plan.md` §2 | Low |
| MR-22 | A freshly authored `api-client.ts` interceptor silently re-introduces the tenant hole in the UI | M | **High** | A fresh interceptor must not emit a client-pickable `x-tenant-id` (the now-removed develop `api-client` did — VERIFIED anti-pattern to avoid, not a file to lift); send only the server-authorized active tenant before P3 wiring (frontend-migration-plan §2 ⚠; tenant plan §3.4) | `tenant-isolation-remediation-plan.md` §3.4 | Low (fixed pre-integration) |
| MR-23 | Route guards become client-only (bypassable) | M | Med | Guards are UX-only; the server RBAC (fail-closed) is the enforcement boundary; every route is also permission-gated in the API | `authentication-remediation-plan.md` Stage 2 | Low (server-enforced) |

## 6. Healthcare features & hardening (P4/P5)

| ID | Migration | L | I | Mitigation | Owner plan | Residual |
|---|---|---|---|---|---|---|
| MR-24 | P4 clinical features built on a not-yet-deduplicated domain | H (if sequenced wrong) | High | P4 is gated on P2 domain dedup + P3 contracts (roadmap ordering); do not start clinical features before GL/Inventory/Patients are single-sourced | `recommended-next-steps.md` P4 | Low (sequencing) |
| MR-25 | PHI handling in clinical data (HIPAA-class) not yet a first-class concern | M | **High** | P4 must add PHI field-level encryption + audit (the `his/data-encryption` + consent modules exist but are unverified-effective); a data-classification + access-review pass precedes go-live | Out of P0 scope; flagged for P4 planning | Med |
| MR-26 | Fake "replica" gives false HA assurance | M | Med | Replace with real streaming replication / managed DB in P5; remove the misleading "HA" claim from docs | `database-consolidation-plan.md` §5 | Med (until P5) |
| MR-27 | Observability absent → silent production failures | M | Med | P5 adds tracing + metrics + log shipping + alerting; P0–P2 rely on structured correlation IDs only (document the gap) | `technical-debt-register.md` TD-38 | Med (until P5) |

## 7. Cross-cutting process risks

| ID | Risk | L | I | Mitigation |
|---|---|---|---|---|
| MR-28 | Doc claims ("100% production ready", false Argon2/BullMQ/Redis-pubsub, drifting test counts) erode confidence in the plan | M | Med | All prior "certified" claims re-labelled UNVERIFIED (executive-summary §3); new docs carry evidence labels; a P1 doc-refresh replaces legacy claims with executed-test evidence |
| MR-29 | ~~Two divergent auth models coexist during P2 (hand-rolled + develop jsonwebtoken)~~ — **Moot after develop removal** | M | Med | develop is removed; there is no second live kernel — the primary backend's hand-rolled stack is the only one, and the refresh/membership additions are authored on top of it; one-stack decision recorded (auth plan §7.1) |
| MR-30 | Consolidation scope creep into feature work | M | High | Hard rule: P0–P3 are structural/security/contract work; no new clinical/hospital features until P4 (user rule §6) |

## 8. Top-5 risks to track as the program's critical path

1. **MR-01 / MR-03** — secret & dump leakage at staging/push (gated by `.gitignore` + secret scan + privacy confirmation).
2. **MR-10** — the tenant-isolation stop-gap must not have a false negative (hostile-header e2e + RLS backstop).
3. **MR-15 / MR-16** — domain data-merge correctness (checksum parity + deeper-implementation authority picks).
4. **MR-22** — the UI interceptor must not re-introduce the tenant hole at P3.
5. **MR-24 / MR-30** — sequencing discipline: no P4 features before P2 dedup + P3 contracts.

**Residual-risk posture after P0–P2 with mitigations applied:** no residual *critical* risks; the remaining residual risks are *medium* (sequencing, god-repo split, doc drift) and are continuously retired by P4/P5. This is an *estimate*; each MR's "residual" column must be re-scored at its phase gate with executed-test evidence, not assertion.
