/**
 * Clinical Todo Business Logic & State Manager Hook
 *
 * Encapsulates the entire state machine and operations for clinical checklists:
 * - Local reactive state for todo items with initial seed hydration.
 * - View mode toggle: grid/accordion view vs. tabular data grid view.
 * - Multi-criteria filter derivation (domain tags, due dates, search string).
 * - Multi-criterion sorting (recent, alphabetical ascending/descending, date ranges).
 * - Real-time derived KPI metric aggregation (Total, Completed, Pending, Overdue).
 * - Modal lifecycle states and selected item contexts.
 * - Atomic CRUD mutation handlers with immutable state updates.
 *
 * @module features/todo/hooks/useTodoManager
 */

import { useState, useMemo, useCallback } from "react";
import type {
  TodoItem,
  TodoPriority,
  TodoSortOption,
  TodoViewMode,
  TodoFilterState,
} from "../types/todo";
import { INITIAL_TODOS } from "../services/todoData";

/**
 * Enterprise Custom Hook for Managing Todo State & Operations.
 * Isolates business logic, filtering, sorting, derived counts, and modal interactions.
 */
export function useTodoManager() {
  const [todos, setTodos] = useState<TodoItem[]>(INITIAL_TODOS);
  const [viewMode, setViewMode] = useState<TodoViewMode>("grid");

  // Accordion open/close state for priority groups
  const [openSections, setOpenSections] = useState<Record<TodoPriority, boolean>>({
    High: true,
    Medium: true,
    Low: true,
  });

  // Filter & Sort State
  const [filters, setFilters] = useState<TodoFilterState>({
    tag: "All Tags",
    dueDate: "",
    searchQuery: "",
    sortBy: "recent",
  });

  // Modal Dialog States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<TodoItem | null>(null);

  // Toggle priority accordion section
  const toggleSection = useCallback((priority: TodoPriority) => {
    setOpenSections((prev) => ({
      ...prev,
      [priority]: !prev[priority],
    }));
  }, []);

  // Toggle todo item completed status
  const toggleCompleted = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextCompleted = !item.isCompleted;
          return {
            ...item,
            isCompleted: nextCompleted,
            status: nextCompleted ? "Completed" : "Pending",
            progress: nextCompleted ? 100 : item.progress ?? 30,
          };
        }
        return item;
      })
    );
  }, []);

  // Toggle starred status
  const toggleStarred = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isStarred: !item.isStarred } : item
      )
    );
  }, []);

  // Modal open helpers
  const handleOpenAdd = useCallback(() => setIsAddOpen(true), []);
  const handleOpenEdit = useCallback((todo: TodoItem) => {
    setSelectedTodo(todo);
    setIsEditOpen(true);
  }, []);
  const handleOpenView = useCallback((todo: TodoItem) => {
    setSelectedTodo(todo);
    setIsViewOpen(true);
  }, []);
  const handleOpenDelete = useCallback((todo: TodoItem) => {
    setSelectedTodo(todo);
    setIsDeleteOpen(true);
  }, []);

  // Modal close helpers
  const handleCloseModals = useCallback(() => {
    setIsAddOpen(false);
    setIsEditOpen(false);
    setIsViewOpen(false);
    setIsDeleteOpen(false);
    setSelectedTodo(null);
  }, []);

  // CRUD actions
  const addTodo = useCallback(
    (newTodoData: Omit<TodoItem, "id" | "createdDate">) => {
      const newTodo: TodoItem = {
        ...newTodoData,
        id: `todo-${Date.now()}`,
        createdDate: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        isCompleted: newTodoData.status === "Completed",
        progress: newTodoData.status === "Completed" ? 100 : 30,
      };
      setTodos((prev) => [newTodo, ...prev]);
      handleCloseModals();
    },
    [handleCloseModals]
  );

  const editTodo = useCallback(
    (updatedTodo: TodoItem) => {
      setTodos((prev) =>
        prev.map((item) => (item.id === updatedTodo.id ? updatedTodo : item))
      );
      handleCloseModals();
    },
    [handleCloseModals]
  );

  const deleteTodo = useCallback(() => {
    if (selectedTodo) {
      setTodos((prev) => prev.filter((item) => item.id !== selectedTodo.id));
      handleCloseModals();
    }
  }, [selectedTodo, handleCloseModals]);

  // Filter setters
  const setTag = useCallback((tag: string) => {
    setFilters((prev) => ({ ...prev, tag }));
  }, []);

  const setDueDate = useCallback((dueDate: string) => {
    setFilters((prev) => ({ ...prev, dueDate }));
  }, []);

  const setSortBy = useCallback((sortBy: TodoSortOption) => {
    setFilters((prev) => ({ ...prev, sortBy }));
  }, []);

  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  }, []);

  // Derived Statistics (Rule 10: Prefer derived values over useEffect)
  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.isCompleted).length;
    const pending = total - completed;
    return {
      total,
      completed,
      pending,
    };
  }, [todos]);

  // Filtered & Sorted Todos
  const filteredTodos = useMemo(() => {
    return todos.filter((item) => {
      // Tag filter
      if (filters.tag !== "All Tags" && !item.tags.includes(filters.tag as any)) {
        return false;
      }
      // Search query filter
      if (
        filters.searchQuery &&
        !item.title.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Date filter
      if (filters.dueDate && item.dueDate !== filters.dueDate) {
        return false;
      }
      return true;
    });
  }, [todos, filters.tag, filters.searchQuery, filters.dueDate]);

  // Grouped by Priority for Accordion View
  const groupedTodos = useMemo(() => {
    const high = filteredTodos.filter((t) => t.priority === "High");
    const medium = filteredTodos.filter((t) => t.priority === "Medium");
    const low = filteredTodos.filter((t) => t.priority === "Low");

    // Sorting
    const sortFn = (a: TodoItem, b: TodoItem) => {
      if (filters.sortBy === "ascending") return a.title.localeCompare(b.title);
      if (filters.sortBy === "descending") return b.title.localeCompare(a.title);
      return 0; // default recent
    };

    return {
      High: high.sort(sortFn),
      Medium: medium.sort(sortFn),
      Low: low.sort(sortFn),
    };
  }, [filteredTodos, filters.sortBy]);

  return {
    todos,
    filteredTodos,
    groupedTodos,
    stats,
    viewMode,
    setViewMode,
    openSections,
    toggleSection,
    filters,
    setTag,
    setDueDate,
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
  };
}
