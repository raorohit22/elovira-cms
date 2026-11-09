# Elovira Engineering Contribution Guidelines

## 1. Core Engineering Philosophy

- **Architecture First:** Think before writing code. Identify requirements, edge cases, module boundaries, and persistence strategies.
- **Documentation First:** Every significant feature or architectural refactoring requires an implementation plan under `docs/implementation-plans/`.
- **Zero-Trust Security:** Every controller fails closed by default. Never bypass tenant isolation. Never commit secrets.

---

## 2. Git Branching & Workflow Model

- `main`: Protected production branch.
- `develop`: Active integration branch.
- Branch naming conventions:
  - `feature/<domain>-<description>` (e.g., `feature/patient-registration`)
  - `bugfix/<domain>-<description>` (e.g., `bugfix/tenant-rls-leak`)
  - `chore/<tooling>-<description>` (e.g., `chore/eslint-strict-rules`)
  - `docs/<topic>-<description>` (e.g., `docs/abdm-architecture`)

---

## 3. Commit Message Standards (Conventional Commits)

Format: `<type>(<scope>): <short description>`

- `feat(patient)`: add patient registration wizard
- `fix(tenant)`: prevent cross-tenant record leakage
- `refactor(database)`: isolate repository transaction handling
- `docs(audit)`: complete phase 0 backend deep audit
- `test(billing)`: add invoice lifecycle integration tests
- `chore(ci)`: add pull request validation workflow
