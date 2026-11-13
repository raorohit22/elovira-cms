/**
 * Clinical Todo Route Orchestrator
 *
 * Route endpoint (`/applications/todo/`):
 * - Consumes `useTodoManager` for state, derived counts, and modal handlers.
 * - Supports dual view modes: Priority Accordion (`grid`) and Headless DataTable (`list`).
 * - Bridges filter toolbar, stats metrics bar, and CRUD modals (Add, Edit, View, Delete).
 *
 * @module routes/applications/todo/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { Plus, LayoutGrid, ListTree, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { useTodoManager } from "@/features/todo/hooks/useTodoManager";
import { TodoFilterToolbar } from "@/features/todo/components/TodoFilterToolbar";
import { TodoPriorityAccordion } from "@/features/todo/components/TodoPriorityAccordion";
import { TodoTableView } from "@/features/todo/components/TodoTableView";
import { AddTodoModal } from "@/features/todo/components/AddTodoModal";
import { EditTodoModal } from "@/features/todo/components/EditTodoModal";
import { ViewTodoModal } from "@/features/todo/components/ViewTodoModal";

export const Route = createFileRoute("/applications/todo/")({
  component: TodoPage,
});

/**
 * TodoPage Component
 *
 * Enterprise-grade Todo Dashboard matching applications/contacts and preclinic theme todo.html & todo-list.html.
 * Integrates priority-based accordion view, list tree table view, real-time filtering,
 * interactive completion & star toggles, and full CRUD modal operations.
 */
export function TodoPage() {
  const {
    todos,
    groupedTodos,
    stats,
    viewMode,
    setViewMode,
    openSections,
    toggleSection,
    filters,
    setTag,
    setSortBy,
    setSearchQuery,
    toggleCompleted,
    toggleStarred,
    // Modals
    isAddOpen,
    isEditOpen,
    isViewOpen,
    isDeleteOpen,
    selectedTodo,
    handleOpenAdd,
    handleOpenEdit,
    handleOpenView,
    handleOpenDelete,
    handleCloseModals,
    addTodo,
    editTodo,
    deleteTodo,
  } = useTodoManager();

  return (
    <div className="w-full">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications", path: "#" },
          { title: "Todo" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {/* Create New Button matching contacts.tsx */}
            <Button
              size="sm"
              className="p-2! bg-primary hover:bg-primary-hover text-white"
              onClick={handleOpenAdd}
            >
              <Plus className="w-4 h-4" />
              Create New
            </Button>

            {/* Grid / List View Switcher Buttons with tooltips */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-sm border border-slate-200 dark:border-slate-700">
              <Button
                type="button"
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon-sm"
                onClick={() => setViewMode("grid")}
                data-title="Grid View"
                className={`h-8 w-8 rounded-sm transition-all ${
                  viewMode === "grid"
                    ? "bg-primary text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon-sm"
                onClick={() => setViewMode("list")}
                data-title="Table View"
                className={`h-8 w-8 rounded-sm transition-all ${
                  viewMode === "list"
                    ? "bg-primary text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <ListTree className="w-4 h-4" />
              </Button>
            </div>
          </div>
        }
      />

      {/* Main View: List View (DataTable matching contacts.tsx) OR Grid View */}
      {viewMode === "list" ? (
        <TodoTableView
          todos={todos}
          onToggleComplete={toggleCompleted}
          onToggleStar={toggleStarred}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onView={handleOpenView}
          stats={stats}
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs overflow-hidden">
          {/* Compact Icon-Based Header matching DataTableToolbar */}
          <TodoFilterToolbar
            stats={stats}
            selectedTag={filters.tag}
            onTagChange={setTag}
            selectedSort={filters.sortBy}
            onSortChange={setSortBy}
            searchQuery={filters.searchQuery}
            onSearchChange={setSearchQuery}
          />

          <div className="p-4 sm:p-5">
            <div className="space-y-1">
              <TodoPriorityAccordion
                priority="High"
                todos={groupedTodos.High}
                isOpen={openSections.High}
                onToggle={() => toggleSection("High")}
                onToggleComplete={toggleCompleted}
                onToggleStar={toggleStarred}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
                onView={handleOpenView}
              />
              <TodoPriorityAccordion
                priority="Medium"
                todos={groupedTodos.Medium}
                isOpen={openSections.Medium}
                onToggle={() => toggleSection("Medium")}
                onToggleComplete={toggleCompleted}
                onToggleStar={toggleStarred}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
                onView={handleOpenView}
              />
              <TodoPriorityAccordion
                priority="Low"
                todos={groupedTodos.Low}
                isOpen={openSections.Low}
                onToggle={() => toggleSection("Low")}
                onToggleComplete={toggleCompleted}
                onToggleStar={toggleStarred}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
                onView={handleOpenView}
              />
            </div>

            {/* Footer Load More Button */}
            <div className="text-center pt-6">
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-4 text-xs sm:text-sm font-medium bg-primary text-white hover:bg-primary-hover hover:text-white border-0 gap-2 shadow-xs"
              >
                <Loader2 className="w-3.5 h-3.5" />
                Load More
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* CRUD Modals */}
      <AddTodoModal
        isOpen={isAddOpen}
        onClose={handleCloseModals}
        onAdd={addTodo}
      />

      <EditTodoModal
        isOpen={isEditOpen}
        onClose={handleCloseModals}
        todo={selectedTodo}
        onSave={editTodo}
      />

      <ViewTodoModal
        isOpen={isViewOpen}
        onClose={handleCloseModals}
        todo={selectedTodo}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={handleCloseModals}
        onConfirm={deleteTodo}
        title="Delete Confirmation"
        description="Are you sure want to delete this todo?"
      />
    </div>
  );
}

export default TodoPage;
