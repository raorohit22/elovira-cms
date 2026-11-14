/**
 * @file index.tsx
 * @description Clinic Services directory route component matching services.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb and "New Service" trigger button
 * - Full table view with department categorization, price, and active status
 * - Add Service modal dialog (#add_service)
 * - Edit Service modal dialog (#edit_service)
 * - Delete Confirmation modal dialog (#delete_service)
 * - Uses shared Modal primitive with smooth centered animation and elevated selects.
 *
 * @module routes/clinic/services/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { ServiceTableView } from "@/features/services/components/ServiceTableView";
import { AddServiceModal } from "@/features/services/components/AddServiceModal";
import { EditServiceModal } from "@/features/services/components/EditServiceModal";
import { INITIAL_SERVICES } from "@/features/services/data/mock-services";
import type { Service, ServiceFormData } from "@/features/services/types/service";

export const Route = createFileRoute("/clinic/services/")({
  component: ServicesPage,
});

function adaptApiService(s: any): Service {
  return {
    id: s.id,
    name: s.name,
    department: s.category === "CONSULTATION" ? "Cardiology" : "Laboratory",
    price: Number(s.price || 0),
    status: s.is_active ? "Active" : "Inactive",
    createdAt: s.effective_from || new Date().toISOString().split("T")[0],
  };
}

function ServicesPage() {
  const { data: apiServices } = useQuery<any[]>({
    queryKey: ["clinic-services"],
    queryFn: () => apiClient.get<any[]>("/clinic/services"),
  });

  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);

  useEffect(() => {
    if (apiServices && apiServices.length > 0) {
      setServices(apiServices.map(adaptApiService));
    }
  }, [apiServices]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Handle Add New Service
  const handleAddService = (formData: ServiceFormData) => {
    const newService: Service = {
      id: `srv-${Date.now()}`,
      name: formData.name,
      department: formData.department,
      price: Number(formData.price) || 0,
      status: formData.status || "Active",
      createdAt: new Date().toISOString().split("T")[0],
    };

    setServices((prev) => [newService, ...prev]);
  };

  // Open Edit Modal
  const handleOpenEdit = (service: Service) => {
    setSelectedService(service);
    setIsEditModalOpen(true);
  };

  // Handle Save Edit
  const handleSaveEdit = (updatedService: Service) => {
    setServices((prev) =>
      prev.map((s) => (s.id === updatedService.id ? updatedService : s))
    );
    setSelectedService(null);
  };

  // Open Delete Modal
  const handleOpenDelete = (service: Service) => {
    setSelectedService(service);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (selectedService) {
      setServices((prev) => prev.filter((s) => s.id !== selectedService.id));
      setIsDeleteModalOpen(false);
      setSelectedService(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Services" }]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Service
          </Button>
        }
      />

      {/* Main Table */}
      <ServiceTableView
        services={services}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Add Service Modal */}
      <AddServiceModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddService}
      />

      {/* Edit Service Modal */}
      <EditServiceModal
        isOpen={isEditModalOpen}
        service={selectedService}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedService(null);
        }}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedService(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete?"
      />
    </div>
  );
}

export default ServicesPage;
