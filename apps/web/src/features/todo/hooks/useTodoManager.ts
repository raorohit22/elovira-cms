/**
 * Clinical Todo Business Logic & State Manager Hook wired cleanly to `/clinic/workspace/todos`.
 * @module features/todo/hooks/useTodoManager
 */

import { useCallback, useMemo, useState } from "react";
import { toast } from "@elovira/ui";
import {
  useWorkspaceTaskMutations,
  useWorkspaceTasks,
} from "@/lib/hooks/use-workspace";
import type {
  TodoFilterState,
  TodoItem,
  TodoPriority,
  TodoSortOption,
  TodoStatus,
  TodoTag,
  TodoViewMode,
} from "../types/todo";

export function useTodoManager() {
  const { data: apiTodos = [] } = useWorkspaceTasks("todos");
  const { createTask, updateTask, deleteTask } = useWorkspaceTaskMutations("todos");

  const [viewMode, setViewMode] = useState<TodoViewMode>("grid");
  const [openSections, setOpenSections] = useState<Record<TodoPriority, boolean>>({
    High: true,
    Medium: true,
    Low: true,
  });

  const [filters, setFilters] = useState<TodoFilterState>({
    tag: "All Tags",
    dueDate: "",
    searchQuery: "",
    sortBy: "recent",
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<TodoItem | null>(null);

  const todos = useMemo<TodoItem[]>(
    () =>
      apiTodos.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        priority: (["High", "Medium", "Low"].includes(row.priority) ? row.priority : "Medium") as TodoPriority,
        status: (["Completed", "Pending", "Onhold", "Inprogress"].includes(row.status) ? row.status : "Pending") as TodoStatus,
        tags: (Array.isArray(row.tags) ? row.tags : ["Internal"]) as TodoTag[],
        assignees: (Array.isArray(row.assignees) ? row.assignees : []).map((a, idx) => ({
          id: `${row.id}-a-${idx}`,
          name: a.name || "Staff",
          avatar: a.avatar || "",
        })),
        dueDate: row.dueDate || "—",
        createdDate: row.createdDate || "—",
        isStarred: Boolean(row.isStarred),
        isCompleted: Boolean(row.isCompleted),
        progress: Number(row.progress ?? 0),
      })),
    [apiTodos],
  );

  const toggleSection = useCallback((priority: TodoPriority) => {
    setOpenSections((prev) => ({ ...prev, [priority]: !prev[priority] }));
  }, []);

  const toggleCompleted = useCallback(
    async (id: string) => {
      const target = todos.find((t) => t.id === id);
      if (!target) return;
      const next = !target.isCompleted;
      await updateTask.mutateAsync({
        id,
        isCompleted: next,
        status: next ? "Completed" : "Pending",
        progress: next ? 100 : target.progress ?? 30,
      });
    },
    [todos, updateTask],
  );

  const toggleStarred = useCallback(
    async (id: string) => {
      const target = todos.find((t) => t.id === id);
      if (!target) return;
      await updateTask.mutateAsync({ id, isStarred: !target.isStarred });
    },
    [todos, updateTask],
  );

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

  const handleCloseModals = useCallback(() => {
    setIsAddOpen(false);
    setIsEditOpen(false);
    setIsViewOpen(false);
    setIsDeleteOpen(false);
    setSelectedTodo(null);
  }, []);

  const addTodo = useCallback(
    async (newTodoData: Omit<TodoItem, "id" | "createdDate">) => {
      try {
        await createTask.mutateAsync({
          ...newTodoData,
          isCompleted: newTodoData.status === "Completed",
          progress: newTodoData.status === "Completed" ? 100 : 30,
        });
        toast.success("Todo created");
        handleCloseModals();
      } catch {
        toast.error("Failed to create todo");
      }
    },
    [createTask, handleCloseModals],
  );

  const editTodo = useCallback(
    async (updatedTodo: TodoItem) => {
      try {
        await updateTask.mutateAsync({
          id: updatedTodo.id,
          title: updatedTodo.title,
          description: updatedTodo.description,
          priority: updatedTodo.priority,
          status: updatedTodo.status,
          tags: updatedTodo.tags,
          progress: updatedTodo.progress,
          isCompleted: updatedTodo.isCompleted,
          isStarred: updatedTodo.isStarred,
        });
        toast.success("Todo updated");
        handleCloseModals();
      } catch {
        toast.error("Failed to update todo");
      }
    },
    [updateTask, handleCloseModals],
  );

  const deleteTodo = useCallback(async () => {
    if (!selectedTodo) return;
    try {
      await deleteTask.mutateAsync(selectedTodo.id);
      toast.success("Todo deleted");
      handleCloseModals();
    } catch {
      toast.error("Failed to delete todo");
    }
  }, [selectedTodo, deleteTask, handleCloseModals]);

  const setTag = useCallback((tag: string) => setFilters((p) => ({ ...p, tag })), []);
  const setDueDate = useCallback((dueDate: string) => setFilters((p) => ({ ...p, dueDate })), []);
  const setSortBy = useCallback((sortBy: TodoSortOption) => setFilters((p) => ({ ...p, sortBy })), []);
  const setSearchQuery = useCallback((searchQuery: string) => setFilters((p) => ({ ...p, searchQuery })), []);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.isCompleted).length;
    return { total, completed, pending: total - completed };
  }, [todos]);

  const filteredTodos = useMemo(
    () =>
      todos.filter((item) => {
        if (filters.tag !== "All Tags" && !item.tags.includes(filters.tag as TodoTag)) return false;
        if (filters.searchQuery && !item.title.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false;
        if (filters.dueDate && item.dueDate !== filters.dueDate) return false;
        return true;
      }),
    [todos, filters],
  );

  const groupedTodos = useMemo(() => {
    const sortFn = (a: TodoItem, b: TodoItem) => {
      if (filters.sortBy === "ascending") return a.title.localeCompare(b.title);
      if (filters.sortBy === "descending") return b.title.localeCompare(a.title);
      return 0;
    };
    return {
      High: filteredTodos.filter((t) => t.priority === "High").sort(sortFn),
      Medium: filteredTodos.filter((t) => t.priority === "Medium").sort(sortFn),
      Low: filteredTodos.filter((t) => t.priority === "Low").sort(sortFn),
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
