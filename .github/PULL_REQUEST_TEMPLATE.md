## Jira Traceability
- **Jira Issue:** `[ELV-###]` <!-- Replace with actual Jira Key & URL -->
- **Issue Type:** Story / Task / Bug / Refactor / Hotfix

## Summary of Implementation
- What business requirement or defect does this change address?
- Summary of functional & architectural changes:

## Affected Areas
- [ ] Frontend (`apps/web` / `packages/ui`)
- [ ] Backend (`apps/api`)
- [ ] Shared Contracts (`packages/contracts` / `packages/shared-types`)
- [ ] Database Migrations (`apps/api/src/infrastructure/database/migrations/` + `migration-order.ts`)

## API & Database Changes
- Endpoints / DTOs added or changed:
- Database tables / indexes / RLS changes (list unnumbered `.sql` filename & verify addition to `ORDERED_MIGRATION_FILES`):
- Breaking changes (if any): None

## Security, RBAC & Multi-Tenant Isolation Checklist
- [ ] Backend RBAC/ABAC guards & permissions enforced (no frontend-only checks)
- [ ] Multi-tenant (`tenant_id` / PostgreSQL RLS) & branch isolation preserved
- [ ] Zero secrets, credentials, or sensitive PHI exposed in logs or comments

## Verification & Test Evidence
- Backend (`@elovira/api`):
- Frontend (`@elovira/web` / `@elovira/ui`):
- Build / Typecheck / Lint / Docker verification:

## Known Limitations / Screenshots (if UI change)
- N/A
