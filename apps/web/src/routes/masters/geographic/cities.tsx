/**
 * @fileoverview Geographic Masters — Cities & Districts management route (`/masters/geographic/cities`).
 * @module routes/masters/geographic/cities
 */

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { CitiesTableView } from "@/features/locations/components/CitiesTableView";
import { CityModal } from "@/features/locations/components/CityModal";
import { GeographicDeleteModal } from "@/features/locations/components/GeographicDeleteModal";
import { getCountryFlagUrl } from "@/features/locations/utils/country-flags";
import type { CityFormData, CityItem } from "@/features/locations/types/geographic";
import {
  useGeographicCities,
  useGeographicCountries,
  useGeographicMutations,
} from "@/lib/hooks/use-geographic";

export default function CitiesMasterPage() {
  const { data: apiCities = [] } = useGeographicCities();
  const { data: countries = [] } = useGeographicCountries();
  const { createCity, updateCity, deleteCity } = useGeographicMutations();

  const countryNameByCode = useMemo(
    () => new Map(countries.map((c) => [c.code, c.name])),
    [countries],
  );

  const cities = useMemo<CityItem[]>(
    () =>
      apiCities.map((c) => ({
        id: c.id,
        countryCode: c.countryCode,
        countryName: c.countryName || countryNameByCode.get(c.countryCode) || c.countryCode,
        flag: getCountryFlagUrl(c.flagCode || c.countryCode),
        stateName: c.stateName,
        districtName: c.districtName,
        postalCode: c.postalCode,
        name: c.name,
        status: c.status === "Inactive" ? "Inactive" : "Active",
      })),
    [apiCities, countryNameByCode],
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<CityItem | null>(null);
  const [deletingCity, setDeletingCity] = useState<CityItem | null>(null);

  const handleSave = async (data: CityFormData, id?: string) => {
    try {
      if (id) {
        await updateCity.mutateAsync({
          id,
          countryCode: data.countryCode,
          stateName: data.stateName,
          districtName: data.districtName,
          postalCode: data.postalCode,
          name: data.name,
          status: data.status,
        });
        toast.success("City updated");
      } else {
        await createCity.mutateAsync({
          countryCode: data.countryCode,
          stateName: data.stateName,
          districtName: data.districtName,
          postalCode: data.postalCode,
          name: data.name,
          status: data.status,
        });
        toast.success("City added");
      }
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to save city");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCity) return;
    try {
      await deleteCity.mutateAsync(deletingCity.id);
      toast.success("City deleted");
      setDeletingCity(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete city");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Cities & Districts"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Geographic Masters" },
          { title: "Cities & Districts" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingCity(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New City
          </Button>
        }
      />

      <CitiesTableView
        data={cities}
        onEdit={(city) => {
          setEditingCity(city);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingCity}
      />

      <CityModal open={isModalOpen} onOpenChange={setIsModalOpen} city={editingCity} onSave={handleSave} />

      <GeographicDeleteModal
        open={Boolean(deletingCity)}
        onOpenChange={(open) => !open && setDeletingCity(null)}
        entityName="City"
        itemName={deletingCity?.name}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
