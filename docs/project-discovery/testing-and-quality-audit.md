# Testing & Quality Audit — Phase 0

**Nothing in this phase was executed.** Test counts and pass claims below are structural observations (VERIFIED by reading files) or **DOCUMENTED ONLY** where the source is a claim in docs. No coverage was measured. No test was run.

## 1. Test inventory (VERIFIED by file counts)

| Suite | Location | Files | Live-DB required? |
|---|---|---|---|
| Backend unit specs | `backend/src/**/*.spec.ts` | 159 | No (exercise in-memory fallback) |
| Backend e2e | `backend/test/*.e2e-spec.ts` | 6 | `app.e2e` (no), `persistence-rls.spec` + `regression-persistence-isolation-concurrency.e2e` (**yes**, `localhost:5432/enterprise_core`, default creds) |
| Backend load | `backend/test/load/*.js` (autocannon) | bench scripts | Yes (against running server) |
| Frontend unit | `react-preclinic/src/**/__tests__/*.test.ts` | 4 (data-table engine/filters-sorted/history-aggregations + charts) | No |
| ~~develop branch~~ (REMOVED 2026-11-09) | *Historical:* `apps/api/src/modules/identity/__tests__/auth.service.spec.ts` + others | a few (not an input — the branch is gone; a stale local ref may resolve but must not be relied on) | — |

Discrepancy: docs cite 150 → 190 → 247 → 255 "passing tests" across files; actual spec *file* count is 159 (unit) + 6 (e2e) = 165 files, and no artifact proving pass-count exists. **Treat all pass-claims as UNVERIFIED.**

## 2. Sampled test quality (VERIFIED — read 8 files across both subagent audits + direct spot-checks)

Real assertions, not shells:
- `accounting.service.spec.ts` — balanced-JE + trial-balance behavior; asserts exceptions for closed fiscal year.
- `iam-revocation.spec.ts` — full TestingModule with real `TokenService`+`RedisService`; validation before/after blacklist.
- `outbox.service.spec.ts` — mocks WMS/Inventory/Wallet/Accounting; asserts idempotency skip.
- `workflow.service.spec.ts` — FSM creation, invalid-transition rejection, role-gated transition (member vs manager).
- `token.service.spec.ts` — 12 asserts (valid/tampered/constant-time).
- `his/telehealth.service.spec.ts` — real `HisRepository`+`HisMemoryStore`, mocked DB; session lifecycle + NotFound.
- `clinic/16-billing/billing.accounting.spec.ts` — double-entry posting of clinical invoices.
- `test/app.e2e-spec.ts` — 1,086 lines / 220 `expect(`; supertest against booted `AppModule`; exercises default-deny 401s, superadmin bootstrap, RBAC 403, wrong-password 401.

**Weakness**: nearly all service specs run the **in-memory fallback path** (DB is `@Optional`), so "PostgreSQL + RLS VERIFIED" rows in `docs/implementation-matrix.md` rely on the live-DB e2e + `persistence-rls.spec.ts`, whose passing is DOCUMENTED ONLY.

## 3. Frontend testing (VERIFIED)

Only 4 test files, all in `components/` (data-table suite + charts). **Zero page/route/auth tests.** 243 route files are untested. Given the UI is mock-only, this is expected but a gap for P3.

## 4. TypeScript strictness (VERIFIED, `backend/tsconfig.json`)

```json
"strictNullChecks": false,
"noImplicitAny": false,
"strictBindCallApply": false,
"forceConsistentCasingInFileNames": false,
"noFallthroughCasesInSwitch": false,
"skipLibCheck": true
```
No `strict: true` at all. **Contradicts CLAUDE.md §6.** RECOMMENDATION: enable `strict` in P2 with a per-module rollout; do not flip globally on day 1 (1,036 files).

## 5. Lint / format / quality gates (VERIFIED by config inspection)

- Backend: `.eslintrc.js` (exists; script `lint` present but **not run in CI**); `.prettierrc` present; no Prettier gate in CI.
- Frontend: `eslint.config.js` (flat config, recommended + tseslint + react-hooks + react-refresh); Prettier **absent** in this repo; `format` script **absent**.
- **No coverage gate anywhere; no dependency audit; no branch protection** (repo is a local shell).

## 6. Code-quality observations (VERIFIED by reading)

- **God-repositories**: `HisRepository` 7,927 lines; `ClinicRepository` 1,059 lines; `HisMemoryStore` 2,097 lines.
- **Largest frontend components**: `Sidebar.tsx` 619, `DoctorForm.tsx` 603, `PharmacistPurchaseOrders.tsx` 551, `PharmacistTransfers.tsx` 546 — presentation + logic co-located.
- **Domain triplication** (see `backend-audit.md` §7) is a maintainability multiplier, not just a code smell.
- **Duplicated date libs** on the frontend (`dayjs` + `date-fns`).
- **Dead dependency** `@tanstack/react-query` (0 usages).
- **Stale docs** (`PROJECT_WORK_COMPLETED_TO_DATE.txt` says Node 20; Dockerfile is 22).

## 7. Recommendations (RECOMMENDATION, sequenced in roadmap)

1. **P0**: add a coverage threshold + dependency-audit step to the consolidated CI; make live-DB e2e the gate for RLS claims.
2. **P2**: enable `strict` TS (rollout plan in `domain-deduplication-plan.md`); break god-repositories by domain; eliminate in-memory fallbacks so specs test the real persistence path.
3. **P3**: add page/route/auth tests on the frontend; introduce `packages/contracts` (Zod) + generated client so the two halves are tested against a shared contract.
4. **Do not** delete or weaken the existing 159+6 backend specs; they encode the intended invariants.
