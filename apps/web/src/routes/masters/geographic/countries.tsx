/**
 * @fileoverview Geographic Masters — Countries management route (`/masters/geographic/countries`).
 * @module routes/masters/geographic/countries
 */

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { CountriesTableView } from "@/features/locations/components/CountriesTableView";
import { CountryModal } from "@/features/locations/components/CountryModal";
import { GeographicDeleteModal } from "@/features/locations/components/GeographicDeleteModal";
import { getCountryFlagUrl } from "@/features/locations/utils/country-flags";
import type { CountryFormData, CountryItem } from "@/features/locations/types/geographic";
import { useGeographicCountries, useGeographicMutations } from "@/lib/hooks/use-geographic";

export default function CountriesMasterPage() {
  const { data: apiCountries = [] } = useGeographicCountries();
  const { createCountry, updateCountry, deleteCountry } = useGeographicMutations();

  const countries = useMemo<CountryItem[]>(
    () =>
      apiCountries.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        isoAlpha3: c.isoAlpha3,
        phoneCode: c.phoneCode,
        flag: getCountryFlagUrl(c.flagCode || c.code),
        status: c.status === "Inactive" ? "Inactive" : "Active",
      })),
    [apiCountries],
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<CountryItem | null>(null);
  const [deletingCountry, setDeletingCountry] = useState<CountryItem | null>(null);

  const handleSave = async (data: CountryFormData, id?: string) => {
    try {
      if (id) {
        await updateCountry.mutateAsync({
          id,
          name: data.name,
          isoAlpha3: data.isoAlpha3,
          phoneCode: data.phoneCode,
          status: data.status,
        });
        toast.success("Country updated");
      } else {
        await createCountry.mutateAsync({
          code: data.code,
          name: data.name,
          isoAlpha3: data.isoAlpha3,
          phoneCode: data.phoneCode,
          status: data.status,
        });
        toast.success("Country added");
      }
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to save country");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCountry) return;
    try {
      await deleteCountry.mutateAsync(deletingCountry.id);
      toast.success("Country deleted");
      setDeletingCountry(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete country");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Countries"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Geographic Masters" },
          { title: "Countries" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingCountry(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Country
          </Button>
        }
      />

      <CountriesTableView
        data={countries}
        onEdit={(country) => {
          setEditingCountry(country);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingCountry}
      />

      <CountryModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        country={editingCountry}
        onSave={handleSave}
      />

      <GeographicDeleteModal
        open={Boolean(deletingCountry)}
        onOpenChange={(open) => !open && setDeletingCountry(null)}
        entityName="Country"
        itemName={deletingCountry?.name}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
