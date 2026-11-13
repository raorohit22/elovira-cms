/**
 * @file index.tsx
 * @description Location - Countries route orchestrator matching countries.html.
 *
 * Implements:
 * - PageHeader with breadcrumbs "Location / Countries"
 * - Total Countries counter badge and "+ Add New Country" action trigger
 * - Enterprise TanStack DataTable with sorting, search, and pagination
 * - Add, Edit, and Delete country interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 *
 * @module routes/countries/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { CountriesTableView } from "@/features/locations/components/CountriesTableView";
import { CountryModal } from "@/features/locations/components/CountryModal";
import { GeographicDeleteModal } from "@/features/locations/components/GeographicDeleteModal";
import {
  INITIAL_COUNTRIES,
  COUNTRY_FLAG_MAP,
} from "@/features/locations/data/mock-geographic";
import type { CountryItem, CountryFormData } from "@/features/locations/types/geographic";

export const Route = createFileRoute("/countries/")({
  component: CountriesPage,
});

function CountriesPage() {
  const [countries, setCountries] = useState<CountryItem[]>(INITIAL_COUNTRIES);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<CountryItem | null>(null);
  const [deletingCountry, setDeletingCountry] = useState<CountryItem | null>(null);

  const handleAddNew = () => {
    setEditingCountry(null);
    setIsModalOpen(true);
  };

  const handleEdit = (country: CountryItem) => {
    setEditingCountry(country);
    setIsModalOpen(true);
  };

  const handleDelete = (country: CountryItem) => {
    setDeletingCountry(country);
  };

  const handleSave = (data: CountryFormData, id?: string) => {
    const flag = COUNTRY_FLAG_MAP[data.code] || COUNTRY_FLAG_MAP.US;

    if (id) {
      setCountries((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                code: data.code,
                name: data.name,
                flag,
                status: data.status,
              }
            : item
        )
      );
    } else {
      const newCountry: CountryItem = {
        id: `c-${Date.now()}`,
        code: data.code,
        name: data.name,
        flag,
        status: data.status,
      };
      setCountries((prev) => [newCountry, ...prev]);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingCountry) return;
    setCountries((prev) => prev.filter((item) => item.id !== deletingCountry.id));
    setDeletingCountry(null);
  };

  return (
    <div className="space-y-4">
      {/* Header with Title and Add Action at right end */}
      <PageHeader
        title="Countries"
        breadcrumb={[{ title: "Location" }, { title: "Countries" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNew}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Country
          </Button>
        }
      />

      {/* Countries Data Table */}
      <CountriesTableView
        data={countries}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Add / Edit Country Modal */}
      <CountryModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        country={editingCountry}
        onSave={handleSave}
      />

      {/* Delete Confirmation Modal */}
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
