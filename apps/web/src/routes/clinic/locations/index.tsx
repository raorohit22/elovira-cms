/**
 * @file index.tsx
 * @description Multi-Location Clinic Branches & Campus Geofencing Console wired to PostgreSQL.
 *
 * @module routes/clinic/locations/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { apiClient } from "@/lib/api-client";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { LocationTableView } from "@/features/locations/components/LocationTableView";
import { AddLocationModal } from "@/features/locations/components/AddLocationModal";
import { EditLocationModal } from "@/features/locations/components/EditLocationModal";
import { GeofencingPanel } from "@/features/locations/components/GeofencingPanel";
import type { Location, LocationFormData, LocationType } from "@/features/locations/types";

export const Route = createFileRoute("/clinic/locations/")({
  component: LocationsPage,
});

interface BranchApiRow {
  id: string;
  code: string;
  name: string;
  location_type?: LocationType;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  address2?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  pincode?: string | null;
  is_default?: boolean;
  image_url?: string | null;
}

function adaptApiLocation(b: BranchApiRow): Location {
  return {
    id: b.id,
    name: b.name,
    image: b.image_url || "",
    isDefault: Boolean(b.is_default || b.code === "BR-MAIN"),
    locationType: b.location_type || "Both",
    email: b.email || "",
    phone: b.phone || "",
    address1: b.address || "",
    address2: b.address2 || "",
    country: b.country || "United States",
    state: b.state || "",
    city: b.city || "",
    pincode: b.pincode || "",
  };
}

function LocationsPage() {
  const queryClient = useQueryClient();
  const { data: apiLocations = [] } = useQuery<BranchApiRow[]>({
    queryKey: ["clinic-locations"],
    queryFn: () => apiClient.get<BranchApiRow[]>("/clinic/branches"),
  });

  const locations = apiLocations.map(adaptApiLocation);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: (formData: LocationFormData) =>
      apiClient.post("/clinic/branches", {
        name: formData.name,
        locationType: formData.locationType,
        email: formData.email,
        phone: formData.phone,
        address: formData.address1,
        address2: formData.address2,
        country: formData.country,
        state: formData.state,
        city: formData.city,
        pincode: formData.pincode,
        isDefault: formData.isDefault,
        imageUrl: formData.image,
      }),
    onSuccess: () => {
      setErrorBanner(null);
      void queryClient.invalidateQueries({ queryKey: ["clinic-locations"] });
      void queryClient.invalidateQueries({ queryKey: ["header-branches"] });
    },
    onError: (err) => setErrorBanner(err instanceof Error ? err.message : "Failed to create branch."),
  });

  const updateMutation = useMutation({
    mutationFn: (updated: Location) =>
      apiClient.patch(`/clinic/branches/${updated.id}`, {
        name: updated.name,
        locationType: updated.locationType,
        email: updated.email,
        phone: updated.phone,
        address: updated.address1,
        address2: updated.address2,
        country: updated.country,
        state: updated.state,
        city: updated.city,
        pincode: updated.pincode,
        isDefault: updated.isDefault,
        imageUrl: updated.image,
      }),
    onSuccess: () => {
      setErrorBanner(null);
      setSelectedLocation(null);
      void queryClient.invalidateQueries({ queryKey: ["clinic-locations"] });
      void queryClient.invalidateQueries({ queryKey: ["header-branches"] });
    },
    onError: (err) => setErrorBanner(err instanceof Error ? err.message : "Failed to update branch."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/branches/${id}`),
    onSuccess: () => {
      setErrorBanner(null);
      setIsDeleteModalOpen(false);
      setSelectedLocation(null);
      void queryClient.invalidateQueries({ queryKey: ["clinic-locations"] });
      void queryClient.invalidateQueries({ queryKey: ["header-branches"] });
    },
    onError: (err) => {
      setIsDeleteModalOpen(false);
      setErrorBanner(err instanceof Error ? err.message : "Cannot delete branch with linked records.");
    },
  });

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Clinic Locations & Geofencing"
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

      {errorBanner && (
        <div className="rounded-xs border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {errorBanner}
        </div>
      )}

      <LocationTableView
        locations={locations}
        onEdit={(loc) => {
          setSelectedLocation(loc);
          setIsEditModalOpen(true);
        }}
        onDelete={(loc) => {
          setSelectedLocation(loc);
          setIsDeleteModalOpen(true);
        }}
      />

      <GeofencingPanel branches={locations.map((l) => ({ id: l.id, name: l.name }))} />

      <AddLocationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={(data) => createMutation.mutate(data)}
      />

      <EditLocationModal
        isOpen={isEditModalOpen}
        location={selectedLocation}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedLocation(null);
        }}
        onSave={(updated) => updateMutation.mutate(updated)}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedLocation(null);
        }}
        onConfirm={() => selectedLocation && deleteMutation.mutate(selectedLocation.id)}
        title="Delete Branch Location"
        description={`Are you sure you want to delete '${selectedLocation?.name || ""}'?`}
      />
    </div>
  );
}
