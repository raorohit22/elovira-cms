# Git Migration & Preservation Plan (P0)

Canonical repo: `raorohit22/elovira-cms` (`C:\Users\Administrator\Downloads\elovira`). This plan moves the two primary codebases **into** that repo **without** `git init`-ing the standalone folders, **without** touching `origin/main` or any history, and **without** pushing until the tree is verified clean. Read-only today; every mutation below requires sign-off.

> **Supersession (2026-11-09, user directive):** `origin/develop` was **removed** and is **skipped** — it is not a donor. The target layout (root workspace files, `packages/*`, `infrastructure/`, `.github/`, `tests/`, the API client, auth store) is **authored from scratch**. A stale local `origin/develop` ref may still resolve in this repo's git cache; **do not rely on it, and never stage from it.**

## 1. Inventory (what must be protected / excluded)

**Preserve (committed, on the consolidation branch) — the two on-disk codebases:**
- `backend/src/**`, `backend/test/**`, `backend/scripts/{run-migrations,run-seed,verify-cms,export-openapi}.ts`, `backend/package.json`, `nest-cli.json`, `tsconfig*.json`, `.eslintrc.js`, `.prettierrc`, `docker-compose.yml`, `Dockerfile`, `backend/docs/**` (labelled `backend-legacy`), `backend/.github/workflows/ci.yml` (gate *intent* re-used in the freshly authored root workflows), `backend/PROJECT_WORK_COMPLETED_TO_DATE.txt` (labelled UNVERIFIED).
- `react-preclinic/src/**`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `components.json`, `package.json`, `react-preclinic/docs/**`, `react-preclinic/.gitignore`.

**AUTHOR FRESH (no donor — develop is removed; a stale local ref must not be used):**
- Root pnpm workspace files (`pnpm-workspace.yaml` with `packages: [apps/*, packages/*]`, root `package.json`, `tsconfig.base.json`/`tsconfig.json`, `.prettierrc`/`.prettierignore`, `.editorconfig`).
- `packages/{contracts,shared-types,ui,config,tooling}/` — authored per M4.
- `infrastructure/` (docker/{api,web,nginx}, `compose.yaml`, `compose.test.yaml`, `scripts/{db-backup,db-restore,run-migrations,run-seed}`; the 86-migration set is staged from `backend/`, not from any branch) — authored per M3.
- `.github/workflows/{ci,docker-build,pull-request,security-scan}.yml` — authored fresh with the gates in M5 (re-using the gate *intent* of the historical set, written new).
- Root `.gitignore`, `.gitattributes`, `CODEOWNERS`, `CONTRIBUTING.md`, `SECURITY.md` — **written new** (a union of the backend/frontend ignores + the exclude list; the historical develop versions are not copied).
- `tests/` (shared e2e harness + live-DB fixtures) and `.husky/` — authored fresh.
- `.env.example` / `.env.test.example` — authored with **placeholders only** (secret plan CR-4).
- Local `.claude/agents/` (5 files) — commit under `.claude/` (open item, git-audit §6 Q3).

**Exclude / never commit (git-ignored, pre-defined BEFORE any staging):**
- `backend/.env`, `.env.docker` (real values), `backend/storage/**` (DB dumps), `backend/dist/**`, `backend/node_modules/**`, `pnpm-lock.yaml` (regenerated at workspace root, or committed fresh at root only).
- `react-preclinic/dist/**`, `node_modules/**`, `.tanstack/**` (codegen cache), `scratch/**`, `package-lock.json` (npm lock — dropped in favor of pnpm).
- Any `.env*` file that still contains a real credential (gate on `secret-rotation-plan.md` CR-4 cleanup).

## 2. Pre-staging work (P0, in this repo)

1. **Write the root `.gitignore` fresh** (union of the two on-disk codebases' ignores + the exclude list above). Add the missing patterns found in P0: `.tanstack/`, `scratch/`, `storage/`, `dist/`, `*.tsbuildinfo`, `coverage/`.
2. **Secret sweep** of the *would-be-staged* set: run a gitleaks-style scan over the candidate files; any hit blocks staging (`secret-rotation-plan.md` §3). This is done on a copy, not the live dirs.
3. **Snapshot the source-of-truth**: record exact file-hashes of the two standalone dirs (via `git`-less checksum manifest) so "preserve everything" is provable and auditable. This is a manifest file in `docs/`, not a mutation. (No develop SHA is recorded — that branch is removed and skipped.)

## 3. Migration method (content stream, not history merge, not a branch pull)

- **Branch**: `feat/consolidate-primary-sources` — **author the target monorepo layout on the branch** (root workspace files, `packages/*`, `infrastructure/`, `.github/`, `tests/` from scratch, §1 "AUTHOR FRESH"), then **stage** `backend/` → `apps/api` and `react-preclinic/` → `apps/web` into it. Rationale: with develop removed there is no existing skeleton to build off — the layout is created fresh to fit the two on-disk sources.
- **Copy, don't move**: use file copies into the branch's working tree under `apps/api` (M1) and `apps/web` (M2). The standalone `Downloads\backend` and `Downloads\preclinic theme\react-preclinic` remain intact and read-only throughout.
- **Provenance**: add `docs/architecture/provenance.md` recording that every subtree descends from exactly the two on-disk codebases (primary `backend`, primary `react-preclinic`), and that no develop material was used, so ownership is unambiguous (resolves the TD-31 fork-in-road by elimination — the fork no longer exists).
- **No `git init`** in the standalone folders; **no** `git remote` / `push` until step 5; **no** force-push; **no** history rewrite; `origin/main` stays as-is (its empty-tree anomaly is *not* fixed here — git-audit §5 RECOMMENDATION is to re-point main *later* via new commits, never by rewriting `main`'s existing 2 commits).

## 4. Branch model & protection (target, P1)

- `main` (release) ← feature branches merged via PR (per git-audit §3, post-supersession: start with `main` + feature branches; add a `develop` integration branch only if integration churn demands it). Feature branch `feat/consolidate-primary-sources` merges to `main` (or the team's chosen integration branch) via PR.
- **Protected branches** (server-side, on GitHub): `main` (+ any later integration branch) — require passing CI (lint + typecheck + unit + live-DB e2e + coverage + secret-scan) and 1 review. (UNVERIFIED currently — requires `gh`/web check; out of read-only scope.)
- **Tags**: `v0.1.0-consolidated-baseline` at the first fully-consolidated, CI-green commit → immutable baseline.
- **Hooks** (post-approval, P1): `.husky/pre-commit` (lint-staged: prettier + eslint) and `.husky/pre-push` (typecheck + unit). Husky already in the target structure; add as devDep.

## 5. Push gate (the only point where we touch the remote — needs explicit approval)

1. Local branch `feat/consolidate-primary-sources` is CI-green and secret-scan-clean.
2. Confirm `raorohit22/elovira-cms` is **private** (git-audit §4 open question). If public, rotate all CR-* secrets first.
3. Push the branch (not `main` directly) → open PR → merge on green CI.
4. **Do not** push to `main` directly; **do not** delete any branch; **do not** rewrite history; **do not** restore or reuse the removed develop branch.

## 6. Verification (measurable, before any push)

- `git diff --stat` on the branch shows only additions/modifications under `apps/`, `packages/`, `infrastructure/`, `docs/`, `.github/`, `tests/` — with no develop material in the tree (a stale local ref is neither fetched nor staged from).
- Secret scan: **0** hits over the staged tree.
- `git ls-files | grep -E '\.env$|\.env\.docker|\.sql$|node_modules|dist/'` returns **0** lines (nothing sensitive or generated is tracked).
- The exclude list from §1 is literally present in the committed `.gitignore`.
- `pnpm install` (fresh) + `pnpm -r build` + `pnpm -r test` succeed from the branch on a clean machine (no reliance on the local node_modules).

## 7. Rollback

- The branch is additive; rollback = delete `feat/consolidate-primary-sources` (and its unmerged PR). `origin/main` and both standalone dirs are byte-identical to before (verified against the §2.3 manifest). The removed develop branch is not restored and never touched.
- If a push happened and is later found wrong: open a revert PR on the merge; **never** rewrite or force-push `main`.

## 8. Sign-offs needed

1. Approve **content-copy into `feat/consolidate-primary-sources`** (no in-place `git init`). RECOMMENDATION: approve.
2. Approve the **pre-staging root `.gitignore` + secret-scan gate** (P0 Track 1). RECOMMENDATION: approve — it is the precondition for safely committing anything.
3. Confirm repo **privacy** and that we may **push a branch** (step 5) — or hold the branch locally and merge only after a separate explicit push approval. RECOMMENDATION: keep the branch local + verified; push as its own approval-gated step.
4. Approve the **`v0.1.0-consolidated-baseline` tag** as the freeze point.
5. Confirm `.claude/agents/` committed to repo vs. kept user-level (open, git-audit §6 Q3).
