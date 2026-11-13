/**
 * @file index.tsx
 * @description Location - Cities route orchestrator matching cities.html.
 *
 * Implements:
 * - PageHeader with breadcrumbs "Location / Cities"
 * - Total Cities counter badge and "+ Add New City" action trigger
 * - Enterprise TanStack DataTable with sorting, search, and pagination
 * - Add, Edit, and Delete city interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 *
 * @module routes/cities/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { CitiesTableView } from "@/features/locations/components/CitiesTableView";
import { CityModal } from "@/features/locations/components/CityModal";
import { GeographicDeleteModal } from "@/features/locations/components/GeographicDeleteModal";
import {
  INITIAL_CITIES,
  COUNTRY_FLAG_MAP,
} from "@/features/locations/data/mock-geographic";
import type { CityItem, CityFormData } from "@/features/locations/types/geographic";

export const Route = createFileRoute("/cities/")({
  component: CitiesPage,
});

function CitiesPage() {
  const [cities, setCities] = useState<CityItem[]>(INITIAL_CITIES);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<CityItem | null>(null);
  const [deletingCity, setDeletingCity] = useState<CityItem | null>(null);

  const handleAddNew = () => {
    setEditingCity(null);
    setIsModalOpen(true);
  };

  const handleEdit = (city: CityItem) => {
    setEditingCity(city);
    setIsModalOpen(true);
  };

  const handleDelete = (city: CityItem) => {
    setDeletingCity(city);
  };

  const handleSave = (data: CityFormData, id?: string) => {
    const flag = COUNTRY_FLAG_MAP[data.countryCode] || COUNTRY_FLAG_MAP.US;

    if (id) {
      setCities((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                countryCode: data.countryCode,
                countryName: data.countryName,
                flag,
                stateName: data.stateName,
                name: data.name,
                status: data.status,
              }
            : item
        )
      );
    } else {
      const newCity: CityItem = {
        id: `ci-${Date.now()}`,
        countryCode: data.countryCode,
        countryName: data.countryName,
        flag,
        stateName: data.stateName,
        name: data.name,
        status: data.status,
      };
      setCities((prev) => [newCity, ...prev]);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingCity) return;
    setCities((prev) => prev.filter((item) => item.id !== deletingCity.id));
    setDeletingCity(null);
  };

  return (
    <div className="space-y-4">
      {/* Header with Title and Add Action at right end */}
      <PageHeader
        title="Cities"
        breadcrumb={[{ title: "Location" }, { title: "Cities" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNew}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New City
          </Button>
        }
      />

      {/* Cities Data Table */}
      <CitiesTableView
        data={cities}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Add / Edit City Modal */}
      <CityModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        city={editingCity}
        onSave={handleSave}
      />

      {/* Delete Confirmation Modal */}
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
