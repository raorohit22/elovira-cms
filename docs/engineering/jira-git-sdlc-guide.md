# Elovira Jira + GitHub Enterprise SDLC Guide

This guide documents how Antigravity, Atlassian Jira (`https://mcp.atlassian.com/v2/mcp`), and GitHub (`raorohit22/elovira-cms`) work together under Elovira's SDLC Operating Guidelines.

---

## 1. Architecture Overview

| System | Role | Integration Mechanism |
|---|---|---|
| **Atlassian Jira** | Source of truth for Epics, Stories, Tasks, Bugs, Sprints, Acceptance Criteria | Global Remote MCP (`atlassian-mcp-server` -> `https://mcp.atlassian.com/v2/mcp` in `mcp_config.json`) via OAuth |
| **GitHub** | Source control, branches, Pull Requests, CI verification | Antigravity GitHub Plugin (`gh` CLI authenticated as `raorohit22`) + `.github/workflows/sdlc-traceability.yml` |
| **Antigravity Workspace** | Agent rules & SDLC execution workflow | [AGENTS.md](../../AGENTS.md) + [.agents/skills/elovira-sdlc/SKILL.md](../../.agents/skills/elovira-sdlc/SKILL.md) |

---

## 2. One-Time Connection Steps

### A. Authenticate Atlassian Remote MCP in Antigravity
1. Open Antigravity **Additional Options (...) -> MCP Servers** (or **Plugins -> Installed -> MCP Servers**).
2. Locate **`atlassian-mcp-server`** (`https://mcp.atlassian.com/v2/mcp`) and click **Refresh / Authenticate**.
3. Complete the Atlassian OAuth browser sign-in and authorize your Atlassian Cloud Jira site.
4. *(Optional Jira Development Panel sync)*: Install the **GitHub for Jira** app in Jira Apps Marketplace and connect `raorohit22/elovira-cms`. Once linked, branches (`feature/ELV-101-...`), commits (`[ELV-101]`), and PRs (`[ELV-101] Title`) appear automatically inside Jira issues.

### B. Verify GitHub Plugin (`gh`)
- Signed in as `raorohit22` via Antigravity **Plugins -> GitHub**.

### C. Enable Local Git Jira Key Auto-Tag Hook (Optional, Recommended)
Run once in the repository root:
```powershell
git config core.hooksPath .github/hooks
```
When committing on a Jira branch like `feature/ELV-101-patient-registration`, the [commit-msg](../../.github/hooks/commit-msg) hook automatically appends `[ELV-101]` to commits that omit it.

---

## 3. Enforcing Strict Traceability in GitHub CI

By default, [sdlc-traceability.yml](../../.github/workflows/sdlc-traceability.yml) logs an advisory summary warning on Pull Requests missing a Jira key. To fail CI builds on PRs lacking Jira traceability:

1. In GitHub repository **Settings -> Secrets and variables -> Actions -> Variables**, create:
   - `ENFORCE_JIRA_TRACEABILITY` = `true`

---

## 4. Standard Ticket-to-PR Workflow

1. Request feature / bugfix in Antigravity (identifying Jira project key).
2. Agent searches Jira via `atlassian-mcp-server` for existing Epics/Issues, audits Elovira code, and proposes the issue breakdown (awaiting approval before bulk ticket creation).
3. Jira issue transitions to **In Progress**.
4. Create branch `feature/<KEY>-<slug>` (or `bugfix/`, `refactor/`, `hotfix/`).
5. Implement changes + tests, run verification (`tsc`, lint, Jest/Vitest, builds).
6. Push branch & open PR titled `[<KEY>] <Summary>` using `.github/PULL_REQUEST_TEMPLATE.md`.
7. Sync Jira to **In Review** with PR link + test report -> mark **Done** after acceptance.
