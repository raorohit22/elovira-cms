/**
 * @file index.tsx
 * @description HRM - Holidays directory route component matching holidays.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ Add Holiday" action button
 * - TanStack DataTable view with multi-select checkboxes, search, sorting, and row action menus
 * - AddHolidayModal dialog (replaces #add_holiday)
 * - EditHolidayModal dialog (replaces #edit_holiday)
 * - DeleteConfirmModal dialog (replaces #delete_holiday)
 *
 * @module routes/hrm/holidays/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { HolidaysTableView } from "@/features/hrm/holidays/components/HolidaysTableView";
import { AddHolidayModal } from "@/features/hrm/holidays/components/AddHolidayModal";
import { EditHolidayModal } from "@/features/hrm/holidays/components/EditHolidayModal";
import { INITIAL_HOLIDAYS } from "@/features/hrm/holidays/data/mock-holidays";
import type {
  Holiday,
  HolidayFormData,
} from "@/features/hrm/holidays/types/holiday";

export const Route = createFileRoute("/hrm/holidays/")({
  component: HolidaysPage,
});

function adaptApiHoliday(h: any): Holiday {
  const d = h.date ? new Date(h.date) : new Date();
  return {
    id: h.id,
    name: h.name,
    date: format(d, "dd MMM yyyy"),
    day: h.day || format(d, "EEEE"),
    status: h.status || "Upcoming",
    description: `Official holiday: ${h.name}`,
  };
}

function HolidaysPage() {
  const { data: apiHolidays } = useQuery<any[]>({
    queryKey: ["clinic-holidays"],
    queryFn: () => apiClient.get<any[]>("/clinic/hrm/holidays"),
  });

  const [holidays, setHolidays] = useState<Holiday[]>(INITIAL_HOLIDAYS);

  useEffect(() => {
    if (apiHolidays && apiHolidays.length > 0) {
      setHolidays(apiHolidays.map(adaptApiHoliday));
    }
  }, [apiHolidays]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<Holiday | null>(null);

  // Handle Add Holiday
  const handleAddHoliday = (data: HolidayFormData) => {
    const newHoliday: Holiday = {
      id: `hol-${Date.now()}`,
      name: data.name,
      date: format(data.date, "dd MMM yyyy"),
      day: format(data.date, "EEEE"),
      status: data.status,
      description: data.description,
    };

    setHolidays((prev) => [newHoliday, ...prev]);
  };

  // Handle Edit Holiday
  const handleSaveHoliday = (updated: Holiday) => {
    setHolidays((prev) =>
      prev.map((h) => (h.id === updated.id ? updated : h))
    );
  };

  // Handle Delete Holiday
  const handleDeleteHoliday = () => {
    if (!selectedHoliday) return;
    setHolidays((prev) => prev.filter((h) => h.id !== selectedHoliday.id));
    setIsDeleteOpen(false);
    setSelectedHoliday(null);
  };

  const handleTriggerEdit = (holiday: Holiday) => {
    setSelectedHoliday(holiday);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (holiday: Holiday) => {
    setSelectedHoliday(holiday);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Holidays" },
        ]}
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

      {/* TanStack Data Table */}
      <HolidaysTableView
        holidays={holidays}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Holiday Modal */}
      <AddHolidayModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddHoliday}
      />

      {/* Edit Holiday Modal */}
      <EditHolidayModal
        isOpen={isEditOpen}
        holiday={selectedHoliday}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedHoliday(null);
        }}
        onSave={handleSaveHoliday}
      />

      {/* Delete Holiday Confirmation Modal */}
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
