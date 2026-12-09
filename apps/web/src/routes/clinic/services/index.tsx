/**
 * @file index.tsx
 * @description Clinic Services catalogue wired to `/clinic/services` PostgreSQL CRUD.
 * @module routes/clinic/services/index
 */

import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { AddServiceModal } from "@/features/services/components/AddServiceModal";
import { EditServiceModal } from "@/features/services/components/EditServiceModal";
import { ServiceTableView } from "@/features/services/components/ServiceTableView";
import type { Service, ServiceFormData } from "@/features/services/types/service";
import { apiClient } from "@/lib/api-client";

export const Route = createFileRoute("/clinic/services/")({
  component: ServicesPage,
});

interface ApiTariffRow {
  id: string;
  name: string;
  category: string;
  price: string | number;
  is_active: boolean;
  effective_from?: string;
}

function adaptApiService(s: ApiTariffRow): Service {
  return {
    id: s.id,
    name: s.name,
    department: s.category || "General Medicine",
    price: Number(s.price || 0),
    status: s.is_active ? "Active" : "Inactive",
    createdAt: s.effective_from || new Date().toISOString().split("T")[0],
  };
}

function ServicesPage() {
  const qc = useQueryClient();
  const { data: apiServices = [] } = useQuery<ApiTariffRow[]>({
    queryKey: ["clinic-services"],
    queryFn: () => apiClient.get<ApiTariffRow[]>("/clinic/services"),
  });

  const services: Service[] = apiServices.map(adaptApiService);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const createMutation = useMutation({
    mutationFn: (formData: ServiceFormData) =>
      apiClient.post("/clinic/services", {
        name: formData.name,
        category: formData.department,
        price: Number(formData.price) || 0,
        isActive: formData.status !== "Inactive",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-services"] });
      toast.success("Service tariff created");
    },
    onError: () => toast.error("Failed to create service tariff"),
  });

  const updateMutation = useMutation({
    mutationFn: (updated: Service) =>
      apiClient.patch(`/clinic/services/${updated.id}`, {
        name: updated.name,
        category: updated.department,
        price: Number(updated.price) || 0,
        isActive: updated.status === "Active",
      }),
    onSuccess: () => {
      setSelectedService(null);
      qc.invalidateQueries({ queryKey: ["clinic-services"] });
      toast.success("Service tariff updated");
    },
    onError: () => toast.error("Failed to update service tariff"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/services/${id}`),
    onSuccess: () => {
      setIsDeleteModalOpen(false);
      setSelectedService(null);
      qc.invalidateQueries({ queryKey: ["clinic-services"] });
      toast.success("Service tariff deleted");
    },
    onError: () => toast.error("Failed to delete service tariff"),
  });

  return (
    <div className="w-full space-y-4">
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

      <ServiceTableView
        services={services}
        onEdit={(srv) => {
          setSelectedService(srv);
          setIsEditModalOpen(true);
        }}
        onDelete={(srv) => {
          setSelectedService(srv);
          setIsDeleteModalOpen(true);
        }}
      />

      <AddServiceModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={(data) => createMutation.mutate(data)}
      />

      <EditServiceModal
        isOpen={isEditModalOpen}
        service={selectedService}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedService(null);
        }}
        onSave={(updated) => updateMutation.mutate(updated)}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedService(null);
        }}
        onConfirm={() => selectedService && deleteMutation.mutate(selectedService.id)}
        title="Delete Confirmation"
        description="Are you sure you want to delete this service?"
      />
    </div>
  );
}

export default ServicesPage;
