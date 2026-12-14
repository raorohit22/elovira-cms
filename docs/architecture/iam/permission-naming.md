# Permission Naming & Canonical-Legacy Compatibility

## 1. Canonical Taxonomy (`domain.resource.action`) & Legacy Bridge (`domain:resource:action`)

Elovira synchronizes structured workflow permissions in PostgreSQL `iam_permissions` (`apps/api/src/modules/iam/constants/permission-catalog.ts`) alongside backward-compatible controller strings:

- **Canonical Catalog Keys (`domain.resource.action`):** `patients.patient.read`, `patients.patient.create`, `clinical.encounter.sign`, `billing.invoice.approve`, `iam.role.assign`, `iam.simulator.execute`, `clinical.break_glass.activate`, `clinical.break_glass.review`.
- **Legacy Colon Strings (`domain:resource:action`):** Preserved seamlessly on controller `@RequirePermissions` / `@RequireAnyPermission` decorators (`clinic:patients:read`, `clinic:encounters:write`, `iam:roles:read`, `audit:read`, `own:appointments:read`).
- **Bidirectional Matcher (`permission-aliases.ts` & `permission-matcher.ts`):** Grants written in either canonical dot notation or legacy colon notation satisfy matching requirements across backend `RbacGuard` and frontend `src/lib/permissions.ts` while preserving strict segment wildcard boundaries (`*`, `domain:*`, `domain.resource.*`).

## 2. Granular Workflow Actions & Sensitivity Classification

- **Supported Catalog Actions:** `read`, `list`, `create`, `update`, `delete`, `export`, `approve`, `assign`, `cancel`, `sign`, `close`, `reopen`, `verify`, `refund`, `configure`, `manage`, `execute`, `activate`, `review`.
- **Sensitivity Tiers:** `STANDARD`, `CLINICAL_PHI`, `FINANCIAL`, `RESTRICTED_IAM` (filterable inside `/permissions` Catalog Matrix).
- **Mutating Endpoint Controls:** State-mutating HTTP handlers use write/manage/verify/create actions (`security:write|settings:write`, `scheduling:write|settings:write`, `notifications:manage`, `metadata:manage`); authenticated user preferences and own-account routes use `@SelfService()` with server-side `user.id` pinning.
