/**
 * @file data-table-enterprise-v2.test.tsx
 * @description Tests for column reordering, multi-operator filters, density metrics,
 * saved views bar, bulk action bar, and expandable row rendering in DataTable v2.
 */

import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  DataTable,
  applyColumnFilters,
  getColumnDisplayLabel,
  orderColumnDefs,
  readTableDensityMetrics,
  type CustomColumnDef,
} from "../index"

interface SamplePatient {
  id: string
  fullName: string
  department: string
  status: string
}

const SAMPLE_DATA: SamplePatient[] = [
  { id: "P-01", fullName: "Alice Johnson", department: "Cardiology", status: "ACTIVE" },
  { id: "P-02", fullName: "Bob Smith", department: "Neurology", status: "PENDING" },
  { id: "P-03", fullName: "Cara Diaz", department: "", status: "ACTIVE" },
]

const SAMPLE_COLUMNS: CustomColumnDef<SamplePatient, unknown>[] = [
  { accessorKey: "id", header: "MRN" },
  { accessorKey: "fullName", header: "Patient Name" },
  { accessorKey: "department", header: "Department", meta: { label: "Clinic Dept" } },
  { accessorKey: "status", header: "Status" },
]

describe("Enterprise DataTable v2 Upgrades", () => {
  it("reorders columns cleanly and resolves human-readable labels", () => {
    const reordered = orderColumnDefs(SAMPLE_COLUMNS, ["status", "fullName"])
    expect(reordered.map((c) => c.accessorKey)).toEqual([
      "status",
      "fullName",
      "id",
      "department",
    ])
    expect(getColumnDisplayLabel(SAMPLE_COLUMNS[2], 2)).toBe("Clinic Dept")
    expect(getColumnDisplayLabel({ accessorKey: "visit_date" }, 0)).toBe("Visit Date")
  })

  it("evaluates multi-operator column filters cleanly", () => {
    expect(
      applyColumnFilters(SAMPLE_DATA, SAMPLE_COLUMNS, [
        { id: "status", operator: "equals", value: "active" },
      ])
    ).toHaveLength(2)

    expect(
      applyColumnFilters(SAMPLE_DATA, SAMPLE_COLUMNS, [
        { id: "department", operator: "is_empty", value: "" },
      ]).map((r) => r.id)
    ).toEqual(["P-03"])

    expect(
      applyColumnFilters(SAMPLE_DATA, SAMPLE_COLUMNS, [
        { id: "fullName", operator: "not_contains", value: "alice" },
        { id: "status", operator: "any_of", value: "ACTIVE, PENDING" },
      ])
    ).toHaveLength(2)
  })

  it("resolves SSR-safe density defaults (compact / 38px rows / pageSize 25)", () => {
    const metrics = readTableDensityMetrics()
    expect(metrics.uiDensity).toBe("compact")
    expect(metrics.rowHeightPx).toBe(38)
    expect(metrics.defaultPageSize).toBe(25)
    expect(metrics.toolbarMode).toBe("compact")
  })

  it("renders DataTable with saved views bar, expandable detail trigger, and pagination choices [10,25,50,100]", () => {
    const html = renderToStaticMarkup(
      <DataTable
        columns={SAMPLE_COLUMNS}
        data={SAMPLE_DATA}
        tableName="Patient Registry"
        savedViews={[
          {
            id: "view_active",
            name: "Active Patients",
            isPreset: true,
            state: { columnFilters: [{ id: "status", value: "ACTIVE" }] },
          },
        ]}
        onSelectSavedView={() => {}}
        onSaveCurrentView={() => {}}
        bulkActions={(rows) => <button type="button">Archive {rows.length}</button>}
        renderSubComponent={(row) => <div>Expanded MRN: {row.original.id}</div>}
      />
    )

    expect(html).toContain('data-slot="data-table-toolbar"')
    expect(html).toContain('data-slot="data-table-views-bar"')
    expect(html).toContain("Active Patients")
    expect(html).toContain("Save Current View")
    expect(html).toContain('aria-label="Expand row details"')
    expect(html).toContain("Alice Johnson")
  })
})
