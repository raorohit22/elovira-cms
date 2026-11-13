# Git Audit — Phase 0 (read-only)

No git operation that mutates state was performed. All facts below VERIFIED via `git status`, `git log`, `git ls-tree`, `git rev-parse`, `git config`, `git branch -a` on 2026-11-09.

> **Supersession note (2026-11-09, user directive):** the `develop` branch was **removed** and is **skipped** — it is no longer a source, donor, or preservation target. The target monorepo is authored from scratch from the two on-disk codebases. Sections below that recorded `origin/develop` are kept only as a **historical record of the state at discovery time**; the local `origin/develop` ref may still resolve in this repo's git cache even though the remote branch is gone — **do not rely on it**. All consolidation guidance in §5 is restated accordingly.

## 1. Repository: `C:\Users\Administrator\Downloads\elovira` → `https://github.com/raorohit22/elovira-cms.git`

### 1.1 Working tree (local)

| Item | State |
|---|---|
| Current branch | `main` (local) |
| Tracked files | **Zero.** `git ls-tree -r HEAD` = 0 entries |
| Untracked | `CLAUDE.md`, `README.md`, `.claude/` (agent definitions) — the working tree is 100% untracked |
| `.gitignore` | **Does not exist locally** (the now-removed develop branch *had* one — historical; the target root `.gitignore` is **written new**, not copied from that branch) |
| Git hooks | None installed (only `*.sample` files) |
| Local config | `core.filemode=false`, `core.ignorecase=true` (Windows), `core.symlinks=false`; no user.name/email at repo level (global: "Rohit Yadav" via session) |

### 1.2 Branches

| Branch | HEAD | Tree | Notes |
|---|---|---|---|
| `main` (local + `origin/main`) | `8ca0c7b` "refresh" (parent `eb64279` "chore(root): initialize monorepo foundation") | **Empty (0 files)** | Two empty-tree commits; "refresh" carries no content |
| ~~`origin/develop`~~ | ~~`1a00012`~~ | **REMOVED 2026-11-09** | Was a 279-file pnpm monorepo at discovery time (recorded in `workspace-inventory.md` §2, now historical only). **Skipped per user directive; not a source or preservation target.** The local ref may still resolve in cache — do not rely on it. |

*Historical record (state at discovery, 2026-11-09)*: develop had 17 commits: phase-0 audit → ADR-001-CMS → monorepo init → shared-types/contracts/ui packages → UI data-table suite → infra phase → CI/CD phase → migration-file-name fix → wave-1 core platform & identity → phase-6 architecture doc → runtime fix → all-in-one compose. Conventional-Commit style throughout. *(Retained for provenance; not reused.)*

### 1.3 Changes to preserve

- **Local untracked files** (`CLAUDE.md`, `README.md`, `.claude/`) must survive any future checkout/reset operations.
- **The two on-disk codebases** (`Downloads\backend`, `Downloads\preclinic theme\react-preclinic`) are the only surviving material assets — they have no git of their own, so their on-disk state is the preservation baseline (see §2). develop's 279 files are no longer preserved or reused (branch removed, skipped).

## 2. The two primary codebases are **NOT git repositories** (VERIFIED, `git rev-parse` → "fatal: not a git repository")

- `Downloads\backend` — no `.git`. All work (1,036 TS files, migrations, compose, env files, dumps in `storage/`) is unversioned.
- `Downloads\preclinic theme\react-preclinic` — no `.git`. `dist/` and `node_modules/` are on disk; a `.gitignore` file exists locally (standard Vite template: ignores `node_modules`, `dist`, `dist-ssr`, `*.local`, editor dirs) but is inert without a repo. `.tanstack/` and `scratch/` are **not** covered by it.

**Risk (CRITICAL, see `executive-summary.md`)**: the moment either directory gets `git init`'d, its `.env` secrets, `storage/backups/**/*.sql` dumps, `dist/`, and (if the `.gitignore` is not amended first) generated caches become committable. A preservation plan (`../architecture/consolidation/git-migration-plan.md`) must pre-define the `.gitignore` and the exclude list *before* initialization.

## 3. Conventions to adopt (authored fresh, post-supersession)

- Conventional Commits (`feat(scope):`, `fix(scope):`, `chore:`, `docs(arch):`) — mandated by this project's `CLAUDE.md` §14. Continue.
- **Branch model is now ours to create**: with develop removed, recommend `main` (release) + short-lived feature branches merged via PR; an optional `develop` integration branch only if the team wants one. RECOMMENDATION: start with **`main` + feature branches** (smaller team, fewer moving parts); add `develop` only when integration churn demands it.
- `CODEOWNERS`, `.gitattributes` (line-ending normalization for Windows), `.gitignore`, and husky hooks are all **written new** in the target repo (nothing is copied from the removed develop branch).

## 4. Remote security posture

- Single remote `origin` (GitHub). No branch-protection configuration visible from the local side (server-side setting; **UNVERIFIED** — requires `gh`/web inspection, out of read-only scope here).
- The repo owner is `raorohit22`. **Before any push (P0)**, confirm whether the repo is private; if it has ever been public, treat any secret that was ever staged (the two on-disk codebases' `.env*`, or anything previously committed) as compromised and rotate it (see `secret-rotation-plan.md`).

## 5. Git workflow for the consolidated repository (RECOMMENDATION — detail in `git-migration-plan.md`)

- Keep this repo (`raorohit22/elovira-cms`) as canonical; do **not** `git init` the two standalone folders in place.
- Migration via a **new content-stream authored on a feature branch** `feat/consolidate-primary-sources`: stage `backend/` → `apps/api/` and `react-preclinic/` → `apps/web/`, and **author** `packages/*`, `infrastructure/`, `.github/`, `tests/` fresh (develop is NOT a source; its packages are re-created, not pulled). Document the single provenance (the two on-disk dirs) in `docs/architecture/provenance.md`.
- Branch model per §3 above; PRs gated by CI (lint + typecheck + unit + live-DB e2e + coverage gate + dependency audit + security scan).
- Hooks (post-approval, P1): husky pre-commit (lint-staged) + pre-push (typecheck) — the target structure lists `.husky/`.
- Tags: `v0.1.0-consolidated-baseline` at the first consolidated, CI-green commit so the baseline is immutable.
- **Do not** rewrite `origin/main`'s two empty-tree commits; re-point `main` forward via new commits only. The removed develop branch is not restored and not reused.

## 6. Open questions for the user

- Is `raorohit22/elovira-cms` currently **private**? (Affects secret-exposure severity and push approval.)
- Should `main`'s empty-tree history be left untouched (RECOMMENDATION: yes — never rewrite; just re-point via future commits)?
- Are the 5 `.claude/agents/` definitions meant to be committed to the canonical repo (they are useful; RECOMMENDATION: commit them under `.claude/` with a README, or keep user-level)?
