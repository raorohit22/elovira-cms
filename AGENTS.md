# AGENTS.md — Elovira Enterprise SDLC Operating Guidelines

Jira (via the `atlassian-mcp-server` MCP server) is the source of truth for requirements, backlog, epics, stories, tasks, bugs, sprint state, and acceptance criteria. GitHub (`raorohit22/elovira-cms` via `gh` CLI) is the source of truth for source control and code review.

## 1. Jira-First Discovery & No Duplicates
- Before starting non-trivial work, query the target Jira project via `atlassian-mcp-server` to locate existing Epics, related Stories/Tasks, dependencies, and blockers.
- Never invent Jira issue keys (`ELV-XXX`) from memory and never create duplicate tickets.
- Verify real codebase state (`apps/api`, `apps/web`, `packages/`, migrations) before claiming any Jira item is complete.

## 2. Breakdown & Approval Gate
- Break larger initiatives into **Epic → Story → Task / Bug / Spike → Subtask** with actionable titles, business context, technical scope, measurable acceptance criteria, dependencies, priority, affected module, and test requirements.
- **Wait for explicit user approval before bulk-creating multiple Jira issues.** Never delete existing Jira issues without explicit authorization.

## 3. Git Branching & Commit Traceability
- Create focused branches using the verified Jira key:
  - `feature/<KEY>-<short-slug>`
  - `bugfix/<KEY>-<short-slug>`
  - `refactor/<KEY>-<short-slug>`
  - `hotfix/<KEY>-<short-slug>`
- Reference the Jira key in Conventional Commits: `<type>(<scope>): <summary> [<KEY>]` (e.g. `feat(patient): implement registration [ELV-101]`).
- For database changes, add unnumbered `.sql` files in `apps/api/src/infrastructure/database/migrations/` and append them to `ORDERED_MIGRATION_FILES` in `apps/api/src/infrastructure/database/migration-order.ts`.

## 4. Progress Tracking, PRs & Definition of Done
- Transition Jira status accurately: `In Progress` when coding begins → `Blocked` (with reason) if stuck → `In Review` when PR opens → `Done` **only after** tests, typecheck, lint, build checks, security/RBAC/RLS verification, and review acceptance succeed.
- PR titles must reference the Jira key (`[<KEY>] <Summary>`) and follow `.github/PULL_REQUEST_TEMPLATE.md`.
- Never expose credentials, tokens, passwords, or secrets in Jira comments or PR descriptions.
- Report completion with: Jira key/link, implementation summary, files changed, API/DB changes, test commands + results, branch, commit SHA, PR URL, and any remaining issues.
