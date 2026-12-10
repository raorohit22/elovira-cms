# Permission Naming & HTTP Method Consistency Audit

## 1. Naming Convention

Elovira follows hierarchical colon-separated permissions:

- Platform 2-part: `<domain>:<action>` (e.g., `users:read`, `audit:read`, `settings:write`, `backup:*`)
- Resource 3-part: `<domain>:<resource>:<action>` (e.g., `clinic:patients:read`, `clinic:patients:write`, `iam:roles:create`, `own:appointments:read`)

Standard actions:
- `read`: Safe read/list/view operations (`GET` or pure stateless evaluation endpoints)
- `write` / `create` / `delete` / `verify`: State-mutating operations (`POST`, `PATCH`, `PUT`, `DELETE`)
- `*`: Domain/resource wildcard scoped strictly at colon boundary

---

## 2. Phase 0 Audit: HTTP Mutating Endpoints Guarded by `:read` Permissions

Across the automated scan of all 85 NestJS controllers (`0` unguarded endpoints), **69 `@Post` / `@Patch` / `@Put` / `@Delete` methods declared `:read` permissions**, grouped into two categories:

### Category A — True Security Defects (Mutating Persistent State Under `:read` Permission) — MUST FIX

| Controller | Mutating Methods | Current Permission | Target Permission |
|---|---|---|---|
| `CmsController` (`32-cms-support`) | `POST/PATCH/DELETE` blogs, blog-categories, faqs, pages, testimonials, gallery; `PATCH/DELETE` blog-comments | `clinic:dashboard:read` | Keep `GET` on `clinic:dashboard:read` (or `cms:read` / `clinic:dashboard:read`), move all mutations (`POST`/`PATCH`/`DELETE`) to `settings:write` or `clinic:cms:write` (satisfied by `clinic:*` / `settings:*` for Org Admin & SuperAdmin, blocking read-only users!) |
| `SupportController` (`32-cms-support`) | `POST/PATCH/DELETE` announcements, contact-messages, newsletters, tickets | `clinic:dashboard:read` | Move all mutations (`POST`/`PATCH`/`DELETE`) to `notifications:write` / `clinic:support:write` (never `clinic:dashboard:read`!) |
| `WorkspaceController` (`33-workspace`) | `POST` messages; `POST/PATCH/DELETE` emails, notes, kanban, todos, calendar, contacts | `iam:me:read` / `clinic:dashboard:read` | `POST` messages -> `@SelfService()` (sender pinned to `user.id`); workspace mutations -> `clinic:workspace:write` / `clinic:patients:write` or authenticated self-owned scoping; `nursing/notes` & `nursing/alerts` `GET` -> `clinic:vitals:read`, `POST/PATCH/DELETE` -> `clinic:vitals:write` |
| `NotificationsController` | `PUT :id/read`, `PUT inbox/read-all`, `DELETE :id` | `notifications:read` | Mark `@SelfService()` AND scope SQL strictly to `WHERE user_id = $userId` (prevents reading/mutating other users' inbox!) |
| `SpatialController` (`modules/primitives`) | `POST zones/:id/check-in` (`38/62`) | `primitives:read` | State-mutating check-in/zone creation -> `primitives:create` / `primitives:write` |
| `TeleconsultationController` | `POST /prescriptions` | `clinic:telehealth:write` | `clinic:prescriptions:write` (critical privilege escalation fix!) |
| `DashboardController` | `GET nurse`, `GET receptionist`, `GET pharmacist` | `clinic:dashboard:read` | `clinic:vitals:read`, `clinic:appointments:read`, `clinic:pharmacy:read` respectively |

### Category B — Stateless Computation / Verification RPCs Using `POST` (Read-Safe, Documented)

The following `@Post` endpoints execute read-only validations, filters, tax/distance calculations, or template previews without mutating persistent tenant state, so keeping `:read` matches their semantic contract:
- `PatientPortalController.askAiAssistant` (`POST ai-chat`, `clinic:portal:read`)
- `AuditController.verifyHashChain` (`POST hash-chain/verify`, `audit:read`)
- `DocumentsController.renderTemplate` (`POST templates/:code/render`, `documents:read`)
- `FieldPermissionController.filterFields` (`POST filter`, `iam:read`)
- `UserPermissionController.evaluate` (`POST evaluate`, `iam:read`)
- `CustomFieldsController.validate` (`POST validate`, `metadata:read`)
- `SpatialController.calculateDistance` & `evaluateGeofence` (`primitives:read`)
- `RegionalController.calculateTax` & `calculateWithholding` (`regional:tax:read`)
- `PreparedReportsController.execute` & `ReportingController.execute` (`reporting:read`)
- `DeviceAnomalyController.evaluate` (`security_ops:read`)
