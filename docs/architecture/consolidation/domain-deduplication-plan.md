# Domain Deduplication Plan (P2)

Target: **one table family and one service per business domain**, with the three tiers (core modules / clinic app / HIS app) becoming *assemblies* (composition) over the deduplicated domain layer instead of parallel re-implementations. No automatic merges (user rule §5): each domain below has an explicit authoritative pick, a data-migration direction, and a retirement list.

## 0. Duplicated domains & authoritative recommendations

| # | Domain | Parallel implementations (VERIFIED) | RECOMMENDED authority | Retire/repoint | Reasoning |
|---|---|---|---|---|---|
| 1 | Inventory/Stock | `modules/inventory` (WMA, `inv_*`) · `his/inventory-management` (FEFO, `his_inventory_items`) · `his/stock-management` · `his/purchase-management` · `modules/wms` · `clinic/14-pharmacy` · `his/pharmacy-management` | **`modules/inventory`** as the valuation engine (WMA + non-negative invariant + SLE ledger are the strongest VERIFIED logic, 453-line service); **`his/inventory-management`** for clinical FEFO/batch attributes | `his/stock-management`, `his/purchase-management` → thin APIs over authority #1 | WMA ledger is more rigorous; FEFO is a *feature* of clinical stock, not a second system. WMS stays for warehouse ops. Pharmacy is a consumer. |
| 2 | General Ledger / Billing | `modules/accounting` (`acc_*`, double-entry, FY close) · `clinic/16-billing` (via core AccountingService) · `his/billing-and-invoicing` · `his/ledger` · `055_his_general_ledger.sql` (2nd GL) · `his/accounts-receivable/payable` · `his/expense-management` | **`modules/accounting`** as the single GL | `his/ledger` + `055` second GL → retired after data migration; clinic/HIS billing → invoicing *domain* writing to core GL | Only `modules/accounting` has the double-entry invariant + fiscal-year close VERIFIED. A second GL is a correctness hazard. |
| 3 | Pharmacy | `clinic/14-pharmacy` · `his/pharmacy-management` | **`his/pharmacy-management`** (richer: stock/expiry/orders/suppliers) | `clinic/14-pharmacy` → repoint to HIS pharmacy | HIS pharmacy has more sub-domains; clinic's is a subset. |
| 4 | Patients / EHR | `clinic/02/03/08` · `his/patient-registration-and-directory` · `his/electronic-health-records` · `his/mpi-deduplication` | **`his/patient-registration-and-directory` + `his/electronic-health-records`** (deep EHR, MPI dedup); clinic patient registration → assembly | `clinic/02`/`03` registration/dir → thin over HIS; MPI dedup is the crosswalk source of truth | HIS EHR + MPI is the more complete clinical record. |
| 5 | Laboratory | `clinic/13-laboratory` · `his/laboratory-management` | **`his/laboratory-management`** | clinic lab → repoint | HIS lab is richer (orders/results/panels). |
| 6 | HR / Payroll | `modules/hr` (971-line, payroll+leave+allocation, accounting-integrated) · `his/hrms` (roster/attendance/leave) | **`modules/hr`** as payroll/finance authority; **`his/hrms`** for hospital roster/attendance/shift | Merge attendance/roster into core HR OR keep HIS hrms as the ops layer that writes to core HR | Core HR is finance-grade; HIS hrms is shift/roster. Single source for leave/payroll = core HR. |
| 7 | Notifications | `modules/notifications` (omnichannel) · `his/communications-notifications` | **`modules/notifications`** | HIS comms → repoint to core omnichannel | Core has the channel abstraction; HIS copy is redundant. |

## 1. Approach (per domain, repeatable)

For each of the 7 domains, run the same sub-plan:

1. **Ownership ADR** (`docs/architecture/decisions/ADR-DD-<n>-<domain>.md`): state the authority, the retiring set, data-direction, RLS/table mapping.
2. **Canonical entity contract**: the authority's DTOs move into `packages/contracts` (Zod, **authored fresh** — designed from the backend's DTOs, not pulled from any branch) so both API and UI import one shape.
3. **Data migration (one direction only)**: a scripted backfill from the *retiring* table family into the *authority* family, tenant-scoped, idempotent, checksummed. Source tables go **read-only** (REVOKE DML) but are NOT dropped (preserve, per rule §1.6) — dropped only after a deprecation window.
4. **Repoint**: retiring controllers/services become thin adapters calling the authority service; the old tables stay as frozen snapshots.
5. **RLS**: ensure the authority family's policies use the `app_user` role + `set_config` binding; the `bypass_rls` flag is not required on the app path.
6. **Tests**: (a) authority service unit tests (existing), (b) a migration e2e asserting row-count + checksum parity, (c) a cross-tenant isolation regression on the authority tables.

## 2. Ordering (dependency-safe)

- **GL/Billing (#2) first** — it is the financial source of truth; every other domain's money flows through it.
- **Inventory (#1) second** — feeds pharmacy, billing, WMS.
- **Patients/EHR (#4) third** — the clinical spine.
- Then Lab (#5), Pharmacy (#3), HR (#6), Notifications (#7).

Each is a separable PR; none is blocked on the others except GL→(billing consumers) and Inventory→Pharmacy.

## 3. Non-goals

- No new healthcare features (that is P4).
- No merge of the *core platform* modules (outbox/jobs/workflows/events) — they are already single-instance, not duplicated.
- No dropping of `his-memory.store.ts` in P2 — it is deleted in P2 only after every consumer is confirmed to read from Postgres (the "authoritative persistence" work in `database-consolidation-plan.md`).

## 4. Risks

| Risk | Mitigation |
|---|---|
| Divergent data in the two families at migration time | Checksum + row-count parity gate; read-only source; no dual-write |
| Business-rule loss from a "thinner" authority | The authority picks above favor the *deeper* implementation each time; review each ADR |
| RLS mis-binding during backfill | Backfill runs as `migration_user` (bypass) only, in a per-tenant transaction; app role never used |
| UI breaks on shape change | Contracts package freezes the shape; UI migrates on P3 |

## 5. Sign-offs needed

The 7 authority picks (table §0) are RECOMMENDATIONS. Owner confirms or overrides each before its ADR is written. If any pick is disputed, that domain's ADR is deferred, not forced.
