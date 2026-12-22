/**
 * @file data-table-views-bar.tsx
 * @description Predefined & saved personal/organization view switcher bar with save/delete modal.
 */

import React, { useState } from "react"
import { Bookmark, Building2, Check, Plus, Trash2 } from "lucide-react"
import { Badge } from "../badge/badge"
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
import { Label } from "../label/label"
import { Switch } from "../switch/switch"
import { cn } from "../../utils/cn"

import type {
  CustomColumnDef,
  CustomRow,
  ColumnFiltersState,
  CustomTableInstance,
  SortingState,
} from "./custom-table-types"
import type { ColumnPinPosition } from "./grid-types"

export interface DataTableViewStateSnapshot {
  columnOrder?: string[]
  columnVisibility?: Record<string, boolean>
  columnPinning?: Record<string, "left" | "right" | false>
  columnWidths?: Record<string, number>
  sorting?: Array<{ id: string; desc: boolean }>
  columnFilters?: ColumnFiltersState
  globalFilter?: string
  pageSize?: number
  filterValues?: Record<string, unknown>
}

export interface DataTableSavedViewItem {
  id: string
  name: string
  scope?: "personal" | "organization"
  isDefault?: boolean
  isPreset?: boolean
  state: DataTableViewStateSnapshot
}

/** Applies a saved view snapshot or restores defaults cleanly onto the headless table + grid context. */
export function applySavedViewToTable<TData>(params: {
  table: CustomTableInstance<TData>
  snap?: DataTableViewStateSnapshot | null
  defaultPageSize: number
  replaceColumnWidths: (widths: Record<string, number>) => void
  replaceColumnPins: (pins: Record<string, ColumnPinPosition>) => void
}): void {
  const { table, snap, defaultPageSize, replaceColumnWidths, replaceColumnPins } = params
  if (!snap) {
    table.resetColumnOrder()
    table.resetColumnVisibility()
    table.setColumnPinning({})
    replaceColumnWidths({})
    replaceColumnPins({})
    table.resetColumnFilters()
    table.setSorting?.([])
    table.setGlobalFilter?.("")
    table.setPageSize(defaultPageSize)
    return
  }
  if (snap.columnOrder) table.setColumnOrder(snap.columnOrder)
  if (snap.columnVisibility) table.setColumnVisibility(snap.columnVisibility)
  if (snap.columnPinning) {
    table.setColumnPinning(snap.columnPinning)
    replaceColumnPins(snap.columnPinning)
  }
  if (snap.columnWidths) replaceColumnWidths(snap.columnWidths)
  if (snap.sorting) table.setSorting?.(snap.sorting as SortingState)
  if (snap.columnFilters) table.setColumnFilters?.(snap.columnFilters as ColumnFiltersState)
  if (snap.globalFilter !== undefined) table.setGlobalFilter?.(snap.globalFilter)
  if (snap.pageSize) table.setPageSize(snap.pageSize)
}

export type UnusedColumnRef<TData> = CustomColumnDef<TData, unknown> | CustomRow<TData>

export interface DataTableViewsBarProps {
  views: DataTableSavedViewItem[]
  activeViewId?: string | null
  onSelectView: (view: DataTableSavedViewItem | null) => void
  onSaveView?: (payload: { name: string; scope: "personal" | "organization"; isDefault: boolean }) => void
  onDeleteView?: (viewId: string) => void
  canShareOrgViews?: boolean
}

export function DataTableViewsBar({
  views,
  activeViewId,
  onSelectView,
  onSaveView,
  onDeleteView,
  canShareOrgViews = false,
}: DataTableViewsBarProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [isDefault, setIsDefault] = useState(false)
  const [shareOrg, setShareOrg] = useState(false)

  if (views.length === 0 && !onSaveView) return null

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !onSaveView) return
    onSaveView({
      name: name.trim(),
      scope: shareOrg ? "organization" : "personal",
      isDefault,
    })
    setName("")
    setIsDefault(false)
    setShareOrg(false)
    setOpen(false)
  }

  return (
    <div
      data-slot="data-table-views-bar"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/25 px-[var(--density-toolbar-px,0.75rem)] py-1.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectView(null)}
          className={cn(
            "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium transition-colors border",
            !activeViewId
              ? "border-primary bg-primary/10 text-primary"
              : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          Default View
        </button>

        {views.map((view) => {
          const active = activeViewId === view.id
          return (
            <div
              key={view.id}
              className={cn(
                "inline-flex items-center rounded-sm border text-xs transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              <button
                type="button"
                onClick={() => onSelectView(view)}
                className="inline-flex items-center gap-1 px-2 py-0.5"
              >
                {view.scope === "organization" ? (
                  <Building2 className="h-3 w-3 opacity-75" />
                ) : (
                  <Bookmark className="h-3 w-3 opacity-75" />
                )}
                <span>{view.name}</span>
                {view.isDefault && (
                  <Badge variant="outline" className="ml-0.5 px-1 py-0 text-[9px]">
                    Default
                  </Badge>
                )}
              </button>
              {!view.isPreset && onDeleteView && (
                <button
                  type="button"
                  aria-label={`Delete view ${view.name}`}
                  onClick={() => onDeleteView(view.id)}
                  className="px-1 py-0.5 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          )
        })}
      </div>

      {onSaveView && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="xs" className="gap-1 shrink-0">
              <Plus className="h-3 w-3" /> Save Current View
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">Save Table View</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="table-view-name" className="text-xs font-medium">
                  View Name
                </Label>
                <Input
                  id="table-view-name"
                  required
                  maxLength={120}
                  placeholder="e.g., Active OPD Queue"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-border px-3 py-2">
                <Label htmlFor="table-view-default" className="text-xs cursor-pointer">
                  Set as my default view for this table
                </Label>
                <Switch
                  id="table-view-default"
                  checked={isDefault}
                  onCheckedChange={setIsDefault}
                />
              </div>

              {canShareOrgViews && (
                <div className="flex items-center justify-between rounded-sm border border-border px-3 py-2">
                  <Label htmlFor="table-view-org" className="text-xs cursor-pointer">
                    Share across organization staff
                  </Label>
                  <Switch
                    id="table-view-org"
                    checked={shareOrg}
                    onCheckedChange={setShareOrg}
                  />
                </div>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="gap-1">
                  <Check className="h-3.5 w-3.5" /> Save View
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
