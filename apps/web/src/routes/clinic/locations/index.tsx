/**
 * @file index.tsx
 * @description Clinic Locations directory route component matching locations.html.
 *
 * Implements:
 * - Enterprise PageHeader with total location count indicator and "New Location" trigger
 * - Full table view with clinic logo avatars and address details
 * - Add Location modal dialog (#add_modal)
 * - Edit Location modal dialog (#edit_modal)
 * - Delete Confirmation modal dialog (#delete_modal)
 * - Uses shared Modal primitive with smooth centered animation.
 *
 * @module routes/clinic/locations/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { LocationTableView } from "@/features/locations/components/LocationTableView";
import { AddLocationModal } from "@/features/locations/components/AddLocationModal";
import { EditLocationModal } from "@/features/locations/components/EditLocationModal";
import { INITIAL_LOCATIONS } from "@/features/locations/data/mock-locations";
import type { Location, LocationFormData } from "@/features/locations/types";

export const Route = createFileRoute("/clinic/locations/")({
  component: LocationsPage,
});

function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>(INITIAL_LOCATIONS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  // Handle Add New Location
  const handleAddLocation = (formData: LocationFormData) => {
    const newLocation: Location = {
      ...formData,
      id: `loc-${Date.now()}`,
    };

    setLocations((prev) => {
      // If new location is marked as default, remove default from others
      if (newLocation.isDefault) {
        return [newLocation, ...prev.map((l) => ({ ...l, isDefault: false }))];
      }
      return [newLocation, ...prev];
    });
  };

  // Open Edit Modal
  const handleOpenEdit = (location: Location) => {
    setSelectedLocation(location);
    setIsEditModalOpen(true);
  };

  // Handle Save Edit
  const handleSaveEdit = (updatedLocation: Location) => {
    setLocations((prev) =>
      prev.map((l) => {
        if (l.id === updatedLocation.id) {
          return updatedLocation;
        }
        // If updated location is default, unset default on others
        if (updatedLocation.isDefault) {
          return { ...l, isDefault: false };
        }
        return l;
      })
    );
    setSelectedLocation(null);
  };

  // Open Delete Modal
  const handleOpenDelete = (location: Location) => {
    setSelectedLocation(location);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (selectedLocation) {
      setLocations((prev) => prev.filter((l) => l.id !== selectedLocation.id));
      setIsDeleteModalOpen(false);
      setSelectedLocation(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Locations" }]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Location
          </Button>
        }
      />

      {/* Main Table */}
      <LocationTableView
        locations={locations}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Add Location Modal */}
      <AddLocationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddLocation}
      />

      {/* Edit Location Modal */}
      <EditLocationModal
        isOpen={isEditModalOpen}
        location={selectedLocation}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedLocation(null);
        }}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedLocation(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete?"
      />
    </div>
  );
}
