/**
 * Kanban Triage Board Route Orchestrator
 *
 * Route endpoint (`/applications/kanban/`):
 * - Manages board-level task dictionary (`Record<KanbanStatus, KanbanTask[]>`).
 * - Derives real-time summary statistics (total tasks, pending tasks, completed tasks).
 * - Applies multi-criteria filters: search query text matching and priority levels.
 * - Handles task creation and deletion mutations with immutable dictionary clones.
 *
 * @module routes/applications/kanban/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { KanbanHeader } from "@/features/kanban/components/KanbanHeader";
import { KanbanToolbar } from "@/features/kanban/components/KanbanToolbar";
import { KanbanColumn } from "@/features/kanban/components/KanbanColumn";
import { KANBAN_COLUMNS, INITIAL_TASKS } from "@/features/kanban/services/kanbanData";
import type { KanbanTask, KanbanStatus } from "@/features/kanban/types/kanban";

export const Route = createFileRoute("/applications/kanban/")({
  component: KanbanViewPage,
});

/**
 * KanbanViewPage Orchestrator
 *
 * Enterprise orchestrator for the Kanban Board application.
 * Manages board state across 4 status columns (New, Inprogress, On-hold, Completed),
 * priority/status filtering, search, and task CRUD operations.
 */
function KanbanViewPage() {
  /* ── Board State ── */
  const [tasks, setTasks] = useState<Record<KanbanStatus, KanbanTask[]>>(INITIAL_TASKS);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  /* ── Derived Stats ── */
  const allTasks = useMemo(
    () => Object.values(tasks).flat(),
    [tasks]
  );

  const totalTasks = allTasks.length;

  const completedTasks = useMemo(
    () => tasks.Completed?.length ?? 0,
    [tasks]
  );

  const pendingTasks = totalTasks - completedTasks;

  /* ── Filtered Tasks per Column ── */
  const getFilteredTasks = (status: KanbanStatus): KanbanTask[] => {
    const columnTasks = tasks[status] ?? [];

    return columnTasks.filter((task) => {
      /* Priority filter */
      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      /* Search filter — matches title */
      const matchesSearch =
        !searchQuery ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesPriority && matchesSearch;
    });
  };

  /* ── Handlers ── */
  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => {
      const updated = { ...prev };
      for (const status of Object.keys(updated) as KanbanStatus[]) {
        updated[status] = updated[status].filter((t) => t.id !== taskId);
      }
      return updated;
    });
  };

  const handleAddTask = () => {
    // Placeholder — add task modal integration point
  };

  /* ── Check if status column should be visible ── */
  const isColumnVisible = (status: KanbanStatus) =>
    statusFilter === "All" || statusFilter === status;

  return (
    <div className="space-y-4">
      {/* Page Header — breadcrumb */}
      <PageHeader title="Kanban View" />

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs">
        {/* Card Header — stats bar */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <KanbanHeader
            totalTasks={totalTasks}
            pendingTasks={pendingTasks}
            completedTasks={completedTasks}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Card Body */}
        <div className="p-5">
          {/* Filter Toolbar */}
          <KanbanToolbar
            onPriorityFilter={setPriorityFilter}
            onStatusFilter={setStatusFilter}
            onSortChange={() => {}}
          />

          {/* Kanban Board — horizontal scrollable columns */}
          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {KANBAN_COLUMNS.filter((col) => isColumnVisible(col.status)).map(
              (col) => (
                <KanbanColumn
                  key={col.status}
                  config={col}
                  tasks={getFilteredTasks(col.status)}
                  onDeleteTask={handleDeleteTask}
                  onAddTask={handleAddTask}
                />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default KanbanViewPage;
