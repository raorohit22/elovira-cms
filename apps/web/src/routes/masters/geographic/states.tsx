/**
 * @fileoverview Geographic Masters — States & Provinces management route (`/masters/geographic/states`).
 * @module routes/masters/geographic/states
 */

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { StatesTableView } from "@/features/locations/components/StatesTableView";
import { StateModal } from "@/features/locations/components/StateModal";
import { GeographicDeleteModal } from "@/features/locations/components/GeographicDeleteModal";
import { getCountryFlagUrl } from "@/features/locations/utils/country-flags";
import type { StateFormData, StateItem } from "@/features/locations/types/geographic";
import {
  useGeographicCountries,
  useGeographicMutations,
  useGeographicStates,
} from "@/lib/hooks/use-geographic";

export default function StatesMasterPage() {
  const { data: apiStates = [] } = useGeographicStates();
  const { data: countries = [] } = useGeographicCountries();
  const { createState, updateState, deleteState } = useGeographicMutations();

  const countryNameByCode = useMemo(
    () => new Map(countries.map((c) => [c.code, c.name])),
    [countries],
  );

  const states = useMemo<StateItem[]>(
    () =>
      apiStates.map((s) => ({
        id: s.id,
        countryCode: s.countryCode,
        countryName: s.countryName || countryNameByCode.get(s.countryCode) || s.countryCode,
        stateCode: s.stateCode,
        flag: getCountryFlagUrl(s.flagCode || s.countryCode),
        name: s.name,
        status: s.status === "Inactive" ? "Inactive" : "Active",
      })),
    [apiStates, countryNameByCode],
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingState, setEditingState] = useState<StateItem | null>(null);
  const [deletingState, setDeletingState] = useState<StateItem | null>(null);

  const handleSave = async (data: StateFormData, id?: string) => {
    try {
      if (id) {
        await updateState.mutateAsync({ id, countryCode: data.countryCode, stateCode: data.stateCode, name: data.name, status: data.status });
        toast.success("State updated");
      } else {
        await createState.mutateAsync({ countryCode: data.countryCode, stateCode: data.stateCode, name: data.name, status: data.status });
        toast.success("State added");
      }
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to save state");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingState) return;
    try {
      await deleteState.mutateAsync(deletingState.id);
      toast.success("State deleted");
      setDeletingState(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete state");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="States & Provinces"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Geographic Masters" },
          { title: "States & Provinces" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingState(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New State
          </Button>
        }
      />

      <StatesTableView
        data={states}
        onEdit={(state) => {
          setEditingState(state);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingState}
      />

      <StateModal open={isModalOpen} onOpenChange={setIsModalOpen} state={editingState} onSave={handleSave} />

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
