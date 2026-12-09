/**
 * @file index.tsx
 * @description HRM - Holidays directory route wired cleanly to `/clinic/hrm/holidays`.
 * @module routes/hrm/holidays/index
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { HolidaysTableView } from "@/features/hrm/holidays/components/HolidaysTableView";
import { AddHolidayModal } from "@/features/hrm/holidays/components/AddHolidayModal";
import { EditHolidayModal } from "@/features/hrm/holidays/components/EditHolidayModal";
import type { Holiday, HolidayFormData } from "@/features/hrm/holidays/types/holiday";
import {
  useClinicHolidays,
  useHolidayMutations,
  type ApiHolidayRow,
} from "@/lib/hooks/use-hrm";

function adaptApiHoliday(h: ApiHolidayRow): Holiday {
  const d = h.date ? new Date(h.date) : new Date();
  return {
    id: h.id,
    name: h.name,
    date: format(d, "dd MMM yyyy"),
    day: h.day || format(d, "EEEE"),
    status: (h.status as Holiday["status"]) || "Upcoming",
    description: h.description || `Official holiday: ${h.name}`,
  };
}

function HolidaysPage() {
  const { data: apiHolidays = [] } = useClinicHolidays();
  const { create, update, remove } = useHolidayMutations();
  const holidays = useMemo(() => apiHolidays.map(adaptApiHoliday), [apiHolidays]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<Holiday | null>(null);

  const handleAddHoliday = async (data: HolidayFormData) => {
    try {
      await create.mutateAsync({
        name: data.name,
        date: format(data.date, "yyyy-MM-dd"),
        day: format(data.date, "EEEE"),
        description: data.description,
        status: data.status,
      });
      toast.success("Holiday added");
    } catch {
      toast.error("Failed to create holiday");
    }
  };

  const handleSaveHoliday = async (updated: Holiday) => {
    const parsedDate = Date.parse(updated.date);
    try {
      await update.mutateAsync({
        id: updated.id,
        name: updated.name,
        date: Number.isNaN(parsedDate) ? undefined : format(new Date(parsedDate), "yyyy-MM-dd"),
        day: updated.day,
        description: updated.description,
        status: updated.status,
      });
      toast.success("Holiday updated");
    } catch {
      toast.error("Failed to update holiday");
    }
  };

  const handleDeleteHoliday = async () => {
    if (!selectedHoliday) return;
    try {
      await remove.mutateAsync(selectedHoliday.id);
      toast.success("Holiday removed");
      setIsDeleteOpen(false);
      setSelectedHoliday(null);
    } catch {
      toast.error("Failed to remove holiday");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "HRM", path: "#" }, { title: "Holidays" }]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Holiday
          </Button>
        }
      />

      <HolidaysTableView
        holidays={holidays}
        onEdit={(holiday) => {
          setSelectedHoliday(holiday);
          setIsEditOpen(true);
        }}
        onDelete={(holiday) => {
          setSelectedHoliday(holiday);
          setIsDeleteOpen(true);
        }}
      />

      <AddHolidayModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddHoliday} />
      <EditHolidayModal
        isOpen={isEditOpen}
        holiday={selectedHoliday}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedHoliday(null);
        }}
        onSave={handleSaveHoliday}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Holiday"
        description={
          selectedHoliday
            ? `Are you sure you want to delete "${selectedHoliday.name}"?`
            : "Are you sure you want to delete this holiday?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedHoliday(null);
        }}
        onConfirm={handleDeleteHoliday}
      />
    </div>
  );
}

export default HolidaysPage;
