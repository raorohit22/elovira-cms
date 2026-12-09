/**
 * Kanban Triage Board Route Orchestrator wired cleanly to `/clinic/workspace/kanban`.
 * @module routes/applications/kanban/index
 */

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { KanbanHeader } from "@/features/kanban/components/KanbanHeader";
import { KanbanToolbar } from "@/features/kanban/components/KanbanToolbar";
import { KanbanColumn } from "@/features/kanban/components/KanbanColumn";
import {
  Button,
  Input,
  Label,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import type {
  KanbanColumnConfig,
  KanbanPriority,
  KanbanStatus,
  KanbanTask,
} from "@/features/kanban/types/kanban";
import {
  useChatContacts,
  useWorkspaceTaskMutations,
  useWorkspaceTasks,
} from "@/lib/hooks/use-workspace";

const KANBAN_COLUMN_CONFIGS: Array<Omit<KanbanColumnConfig, "count">> = [
  { status: "New", dotColor: "bg-amber-500", dotBg: "bg-amber-100 dark:bg-amber-950/40" },
  { status: "Inprogress", dotColor: "bg-primary", dotBg: "bg-blue-100 dark:bg-blue-950/40" },
  { status: "On-hold", dotColor: "bg-rose-500", dotBg: "bg-rose-100 dark:bg-rose-950/40" },
  { status: "Completed", dotColor: "bg-emerald-500", dotBg: "bg-emerald-100 dark:bg-emerald-950/40" },
];

function KanbanViewPage() {
  const { data: apiTasks = [] } = useWorkspaceTasks("kanban");
  const { data: contacts = [] } = useChatContacts();
  const { createTask, deleteTask } = useWorkspaceTaskMutations("kanban");

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [addStatus, setAddStatus] = useState<KanbanStatus | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<KanbanPriority>("Medium");
  const [newBudget, setNewBudget] = useState("$1,200");

  const tasksByColumn = useMemo<Record<KanbanStatus, KanbanTask[]>>(() => {
    const grouped: Record<KanbanStatus, KanbanTask[]> = {
      New: [],
      Inprogress: [],
      "On-hold": [],
      Completed: [],
    };
    for (const row of apiTasks) {
      const colStatus = (
        ["New", "Inprogress", "On-hold", "Completed"].includes(row.boardStatus)
          ? row.boardStatus
          : "New"
      ) as KanbanStatus;
      const assignees = Array.isArray(row.assignees)
        ? row.assignees.map((a) => (typeof a === "string" ? a : a.avatar || a.name))
        : [];
      grouped[colStatus].push({
        id: row.id,
        title: row.title,
        priority: (["Low", "Medium", "High"].includes(row.priority) ? row.priority : "Medium") as KanbanPriority,
        budget: row.budget || "$0",
        tasksCompleted: row.tasksCompleted ?? 0,
        tasksTotal: row.tasksTotal ?? 5,
        dueDate: row.dueDate || "—",
        assignees,
        comments: row.comments ?? 0,
        attachments: row.attachments ?? 0,
      });
    }
    return grouped;
  }, [apiTasks]);

  const totalTasks = apiTasks.length;
  const completedTasks = tasksByColumn.Completed.length;
  const pendingTasks = totalTasks - completedTasks;

  const getFilteredTasks = (status: KanbanStatus): KanbanTask[] =>
    tasksByColumn[status].filter((task) => {
      const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
      const matchesSearch = !searchQuery || task.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesPriority && matchesSearch;
    });

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask.mutateAsync(taskId);
      toast.success("Task removed");
    } catch {
      toast.error("Failed to remove task");
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !addStatus) return;
    try {
      await createTask.mutateAsync({
        title: newTitle.trim(),
        boardStatus: addStatus,
        status: addStatus === "Completed" ? "Completed" : "Pending",
        priority: newPriority,
        budget: newBudget.trim() || "$0",
        assignees: contacts.slice(0, 2).map((c) => ({ name: c.name, avatar: c.avatar })),
      });
      toast.success("Kanban project created");
      setNewTitle("");
      setAddStatus(null);
    } catch {
      toast.error("Failed to create kanban project");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Kanban View" />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <KanbanHeader
            totalTasks={totalTasks}
            pendingTasks={pendingTasks}
            completedTasks={completedTasks}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            teamMembers={contacts}
          />
        </div>

        <div className="p-5">
          <KanbanToolbar
            onPriorityFilter={setPriorityFilter}
            onStatusFilter={setStatusFilter}
            onSortChange={() => {}}
          />

          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {KANBAN_COLUMN_CONFIGS.filter(
              (col) => statusFilter === "All" || statusFilter === col.status,
            ).map((col) => {
              const colTasks = getFilteredTasks(col.status);
              return (
                <KanbanColumn
                  key={col.status}
                  config={{ ...col, count: colTasks.length }}
                  tasks={colTasks}
                  onDeleteTask={handleDeleteTask}
                  onAddTask={() => setAddStatus(col.status)}
                />
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(addStatus)}
        onClose={() => setAddStatus(null)}
        title={`New Project (${addStatus || ""})`}
        className="sm:max-w-md"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 p-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Project Title *</Label>
            <Input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Lab Automation Upgrade"
              className="h-9 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Priority</Label>
              <Select value={newPriority} onValueChange={(v) => setNewPriority(v as KanbanPriority)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Budget</Label>
              <Input value={newBudget} onChange={(e) => setNewBudget(e.target.value)} className="h-9 text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setAddStatus(null)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-primary text-white">Add Project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default KanbanViewPage;
