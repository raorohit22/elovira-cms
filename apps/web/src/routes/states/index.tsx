/**
 * @file index.tsx
 * @description Location - States route orchestrator matching states.html.
 *
 * Implements:
 * - PageHeader with breadcrumbs "Location / States"
 * - Total States counter badge and "+ Add New State" action trigger
 * - Enterprise TanStack DataTable with sorting, search, and pagination
 * - Add, Edit, and Delete state interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 *
 * @module routes/states/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { StatesTableView } from "@/features/locations/components/StatesTableView";
import { StateModal } from "@/features/locations/components/StateModal";
import { GeographicDeleteModal } from "@/features/locations/components/GeographicDeleteModal";
import {
  INITIAL_STATES,
  COUNTRY_FLAG_MAP,
} from "@/features/locations/data/mock-geographic";
import type { StateItem, StateFormData } from "@/features/locations/types/geographic";

export const Route = createFileRoute("/states/")({
  component: StatesPage,
});

function StatesPage() {
  const [states, setStates] = useState<StateItem[]>(INITIAL_STATES);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingState, setEditingState] = useState<StateItem | null>(null);
  const [deletingState, setDeletingState] = useState<StateItem | null>(null);

  const handleAddNew = () => {
    setEditingState(null);
    setIsModalOpen(true);
  };

  const handleEdit = (state: StateItem) => {
    setEditingState(state);
    setIsModalOpen(true);
  };

  const handleDelete = (state: StateItem) => {
    setDeletingState(state);
  };

  const handleSave = (data: StateFormData, id?: string) => {
    const flag = COUNTRY_FLAG_MAP[data.countryCode] || COUNTRY_FLAG_MAP.US;

    if (id) {
      setStates((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                countryCode: data.countryCode,
                countryName: data.countryName,
                flag,
                name: data.name,
                status: data.status,
              }
            : item
        )
      );
    } else {
      const newState: StateItem = {
        id: `s-${Date.now()}`,
        countryCode: data.countryCode,
        countryName: data.countryName,
        flag,
        name: data.name,
        status: data.status,
      };
      setStates((prev) => [newState, ...prev]);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingState) return;
    setStates((prev) => prev.filter((item) => item.id !== deletingState.id));
    setDeletingState(null);
  };

  return (
    <div className="space-y-4">
      {/* Header with Title and Add Action at right end */}
      <PageHeader
        title="States"
        breadcrumb={[{ title: "Location" }, { title: "States" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNew}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New State
          </Button>
        }
      />

      {/* States Data Table */}
      <StatesTableView
        data={states}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Add / Edit State Modal */}
      <StateModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        state={editingState}
        onSave={handleSave}
      />

      {/* Delete Confirmation Modal */}
      <GeographicDeleteModal
        open={Boolean(deletingState)}
        onOpenChange={(open) => !open && setDeletingState(null)}
        entityName="State"
        itemName={deletingState?.name}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
