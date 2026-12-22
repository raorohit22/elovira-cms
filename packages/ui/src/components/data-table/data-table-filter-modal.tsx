/**
 * @file data-table-filter-modal.tsx
 * @description Multi-rule column filtering dialog with operator persistence and density spacing.
 */

import { useEffect, useState } from "react"
import { ListFilter, Plus, X } from "lucide-react"
import { Button } from "../button/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../dialog/dialog"
import { Input } from "../input/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select/select"
import { getColumnDisplayLabel } from "./custom-table-core"
import type { ColumnFilterState, CustomTableInstance } from "./custom-table-types"

export interface DataTableFilterModalProps<TData = any> {
  table: CustomTableInstance<TData>
}

interface FilterRule {
  id: string
  column: string
  operator: NonNullable<ColumnFilterState["operator"]>
  value: string
}

const OPERATORS: Array<{ value: FilterRule["operator"]; label: string }> = [
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "does not contain" },
  { value: "equals", label: "equals" },
  { value: "not_equals", label: "does not equal" },
  { value: "starts_with", label: "starts with" },
  { value: "ends_with", label: "ends with" },
  { value: "is_empty", label: "is empty" },
  { value: "not_empty", label: "is not empty" },
  { value: "any_of", label: "is any of (comma-separated)" },
]

function createEmptyRule(defaultColumn = ""): FilterRule {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    column: defaultColumn,
    operator: "contains",
    value: "",
  }
}

export function DataTableFilterModal<TData = any>({
  table,
}: DataTableFilterModalProps<TData>) {
  const [open, setOpen] = useState(false)
  const [rules, setRules] = useState<FilterRule[]>([])
  const columns = table.getAllColumns().filter((col) => col.getCanFilter())

  const defaultColId = columns[0]?.id ?? ""

  useEffect(() => {
    if (!open) return
    const currentFilters = table.state.columnFilters
    if (currentFilters.length > 0) {
      setRules(
        currentFilters.map((f, idx) => ({
          id: `${f.id}_${idx}`,
          column: f.id,
          operator: f.operator ?? "contains",
          value: f.value === undefined || f.value === null ? "" : String(f.value),
        }))
      )
    } else {
      setRules([createEmptyRule(defaultColId)])
    }
  }, [open, table.state.columnFilters, defaultColId])

  const updateRule = <K extends keyof FilterRule>(id: string, field: K, value: FilterRule[K]) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  const removeRule = (id: string) => {
    setRules((prev) => (prev.length <= 1 ? [createEmptyRule(columns[0]?.id ?? "")] : prev.filter((r) => r.id !== id)))
  }

  const applyFilters = () => {
    const nextFilters: ColumnFilterState[] = rules
      .filter((r) => r.column && (r.operator === "is_empty" || r.operator === "not_empty" || r.value.trim() !== ""))
      .map((r) => ({ id: r.column, operator: r.operator, value: r.value }))
    if (table.setColumnFilters) {
      table.setColumnFilters(nextFilters)
    } else {
      table.resetColumnFilters()
      nextFilters.forEach((f) => table.getColumn(f.id)?.setFilterValue(f.value))
    }
    setOpen(false)
  }

  const clearFilters = () => {
    table.resetColumnFilters()
    setRules([createEmptyRule(columns[0]?.id ?? "")])
    setOpen(false)
  }

  const activeCount = table.state.columnFilters.length

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative text-muted-foreground hover:text-foreground"
          title={activeCount > 0 ? `Filters (${activeCount} active)` : "Advanced Filters"}
          data-title="Filter"
        >
          <ListFilter className="h-4 w-4" />
          {activeCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl! border-border">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-foreground">
            Advanced Table Filters
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-2.5 max-h-[55vh] overflow-y-auto py-1">
          {rules.map((rule) => {
            const needsValue = rule.operator !== "is_empty" && rule.operator !== "not_empty"
            return (
              <div key={rule.id} className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove rule"
                  onClick={() => removeRule(rule.id)}
                  className="text-muted-foreground hover:text-destructive shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Select value={rule.column} onValueChange={(v) => updateRule(rule.id, "column", v)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Column" />
                    </SelectTrigger>
                    <SelectContent>
                      {columns.map((col, idx) => (
                        <SelectItem key={col.id} value={col.id}>
                          {getColumnDisplayLabel(col.columnDef, idx)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={rule.operator}
                    onValueChange={(v) => updateRule(rule.id, "operator", v as FilterRule["operator"])}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Operator" />
                    </SelectTrigger>
                    <SelectContent>
                      {OPERATORS.map((op) => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    disabled={!needsValue}
                    placeholder={needsValue ? "Value..." : "No value required"}
                    value={needsValue ? rule.value : ""}
                    onChange={(e) => updateRule(rule.id, "value", e.target.value)}
                  />
                </div>
              </div>
            )
          })}

          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setRules((prev) => [...prev, createEmptyRule(columns[0]?.id ?? "")])}
            className="gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Condition
          </Button>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters} className="sm:mr-auto text-muted-foreground">
            Clear all
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={applyFilters}>
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
