# Implementation Plan: Elovira Repository, Tooling & Git Foundation (Phase 1–3)

**Document ID:** IMP-2026-11-09-001  
**Target Subsystems:** Monorepo Root, Git Strategy, Workspace Configuration, Core Tooling  
**Status:** Ready for Execution  
**Author:** Elovira Architecture Group  
**Date:** 2026-11-09

---

## 1. Objective

Establish the production-grade repository and monorepo workspace foundation for Project Elovira, configuring pnpm workspaces, strict TypeScript bases, ESLint rules, Prettier, EditorConfig, environment templates, and Git workflow standards without authoring application features yet.

## 2. Business Context

Elovira requires an enterprise-grade monorepo setup capable of housing a React 19 web application (`apps/web`), a NestJS modular monolith (`apps/api`), and shared packages (`packages/contracts`, `packages/shared-types`, `packages/ui`). Establishing strict linting, type-checking, and path aliases on Day 1 prevents dependency chaos, circular imports, and formatting inconsistencies.

## 3. Existing State

The target workspace `C:\Users\Administrator\Downloads\elovira` has been cleared per user direction. Phase 0 audit documentation has been written under `docs/architecture/reference-audit/`. No root manifests, lockfiles, or packages currently exist.

## 4. Reference Analysis

- **Frontend Reference:** Uses Vite 8, React 19, Tailwind CSS v4, Lucide icons, and Radix UI. Per user instruction, `@tanstack/react-router` is rejected in favor of `react-router-dom`, while the ECharts charting library (`src/components/charts`) is preserved.
- **Backend Reference:** Uses NestJS 10, TypeScript 5.4, PostgreSQL 17/18 driver (`pg`), and Redis 7 (`ioredis`). Employs a dual-pool database service and zero-trust auth pipeline.

## 5. Proposed Architecture

Establish a standard **pnpm monorepo**:

```
elovira/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── contracts/
│   ├── shared-types/
│   ├── ui/
│   ├── config-eslint/
│   └── config-typescript/
├── infrastructure/
├── docs/
├── .github/
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .editorconfig
├── .gitignore
├── .env.example
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

## 6. Files to Create in This Stage

1. `package.json` (root workspace manifest)
2. `pnpm-workspace.yaml` (workspace definition)
3. `tsconfig.base.json` (strict root TypeScript configuration with path aliases)
4. `.editorconfig` (consistent cross-IDE whitespace, indents, and line-endings)
5. `.gitignore` (comprehensive ignore rules for Node, Vite, NestJS, and environment secrets)
6. `.gitattributes` (enforces LF line-endings across Windows and Linux)
7. `.env.example` (template for application configuration)
8. `.env.test.example` (template for ephemeral test database environment)
9. `README.md` (engineering overview, architecture diagrams, and quickstart guide)
10. `CONTRIBUTING.md` (Git branching, commit conventions, and review guidelines)
11. `SECURITY.md` (vulnerability disclosure policy and healthcare security standards)
12. `CODEOWNERS` (code review ownership rules)

## 7. Security Implications

- `.gitignore` explicitly prevents committing any `.env`, `.env.*` (except `.example`), `storage/`, `uploads/`, or local SQLite/PostgreSQL dumps.
- Fail-fast environment variable validation templates ensure secrets like `JWT_SECRET` cannot be defaulted to insecure strings in production.

## 8. Git Strategy

- Current branch: `main` (clean foundation).
- Integration branch: `develop`.
- Initial commit: `chore(repo): initialize enterprise monorepo workspace and phase 0 audit`.

## 9. Verification & Acceptance Criteria

- `pnpm-workspace.yaml` and root `package.json` are valid.
- `git status` verifies `.gitignore` accurately ignores build artifacts and environment files.
- The repository structure is ready for package dependency installation and application scaffolding in subsequent phases.
