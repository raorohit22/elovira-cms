---
name: elovira-sdlc
description: >-
  End-to-end Enterprise SDLC workflow connecting Jira (Atlassian MCP) and Git/GitHub (`gh` CLI)
  for Elovira. Activate when analyzing features, planning epics/tasks in Jira, creating branches,
  tracking progress across sprints, or opening PRs linked to Jira issues.
---

# Elovira Jira + Git SDLC Runbook

Follow this sequential workflow whenever working on a tracked Elovira requirement, bug, or feature.

## Phase 1: Jira Discovery & Codebase Analysis
1. Inspect Jira via the connected `atlassian-mcp-server` v2 MCP tools (`getAccessibleAtlassianResources`, `discover`, `searchJiraIssuesUsingJql`, `getJiraIssue`, `executeRead`):
   - Identify the target Jira site (`cloudId`) and project key.
   - Search existing Epics/Issues matching the request to prevent duplicates and map dependencies/blockers.
2. Perform codebase impact analysis across:
   - Frontend (`apps/web`, `packages/ui`)
   - Backend (`apps/api`, modules, controllers, guards, DTOs)
   - Shared contracts (`packages/contracts`, `packages/shared-types`)
   - PostgreSQL migrations (`apps/api/src/infrastructure/database/migrations/*.sql` + `migration-order.ts` + RLS/RBAC rules).
3. Define measurable acceptance criteria and test scope.

## Phase 2: Issue Breakdown & Approval Gate
- For single, explicitly requested tickets: create/update the Story/Task/Bug cleanly using an actionable title and structured fields (Context, Scope, Acceptance Criteria, Dependencies, Test Plan).
- For multi-issue hierarchies (Epic + Stories + Tasks + Subtasks): **present the full hierarchy tree and wait for explicit user approval** before creating tickets in bulk.

## Phase 3: Branch & Start Work
1. Transition the approved Jira issue to **In Progress** and add a short start comment noting branch name.
2. Checkout an up-to-date branch using the real Jira issue key:
   - `git checkout -b feature/<KEY>-<slug>` (or `bugfix/`, `refactor/`, `hotfix/`).

## Phase 4: Implement & Verify
1. Implement strictly within module boundaries (`CLAUDE.md`, `AGENTS.md`). Never bypass RBAC/ABAC/RLS or multi-tenant isolation.
2. Verify after final edits using project checks:
   - `pnpm --filter @elovira/api typecheck` & Jest suites (`--runInBand`)
   - `pnpm --filter @elovira/web typecheck`, `lint`, and Vitest suite
   - Production builds & live Docker checks when runtime/DB/UI changed.

## Phase 5: Commit, Push & Pull Request
1. Commit small, focused changes referencing the Jira key:
   - `git commit -m "<type>(<scope>): <description> [<KEY>]"`
2. Push branch (`git push -u origin <branch>`).
3. Create PR using the GitHub plugin launcher (never bare system `gh`):
   ```powershell
   & "C:\Users\Administrator\.gemini\config\plugins\github\skills\github\scripts\gh.cmd" pr create --base main --head <branch> --title "[<KEY>] <Concise PR Title>" --body-file <body-file>
   ```
   Ensure the PR body covers `.github/PULL_REQUEST_TEMPLATE.md` (Jira link, summary, API/DB migrations, RBAC/tenant checks, exact test results, breaking changes).

## Phase 6: Synchronize Jira & Report
1. Transition the Jira issue (`transitionJiraIssue`) to **In Review** (or QA) and post a sanitized progress comment (`addOrEditJiraIssueComment`) containing PR URL, branch name, commit SHA, and verified test summary (no secrets/tokens).
2. Mark **Done** only after PR review/CI checks pass and acceptance criteria are verified.
3. Deliver the §11 SDLC Report (Jira Key & Link, Summary, Files Changed, API/DB Changes, Tests Performed & Results, Branch, Commit SHA, PR URL, Remaining Items).
