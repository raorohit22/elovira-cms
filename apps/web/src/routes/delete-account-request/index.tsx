/**
 * @file index.tsx
 * @description Administration - Delete Account Request route wired strictly to PostgreSQL `/iam/deletion-requests`.
 *
 * @module routes/delete-account-request/index
 */

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { DeleteAccountRequestsTableView } from "@/features/administration/delete-account-requests/components/DeleteAccountRequestsTableView";
import { CancelRequestModal } from "@/features/administration/delete-account-requests/components/CancelRequestModal";
import { DeleteRequestModal } from "@/features/administration/delete-account-requests/components/DeleteRequestModal";
import { AddDeleteRequestModal } from "@/features/administration/delete-account-requests/components/AddDeleteRequestModal";
import type {
  DeleteAccountRequestItem,
  DeleteAccountRequestFormData,
} from "@/features/administration/delete-account-requests/types/delete-request";
import { apiClient } from "@/lib/api-client";

const KEY = ["iam", "deletion-requests"] as const;

function DeleteAccountRequestPage() {
  const qc = useQueryClient();
  const { data: requests = [] } = useQuery<DeleteAccountRequestItem[]>({
    queryKey: KEY,
    queryFn: () => apiClient.get<DeleteAccountRequestItem[]>("/iam/deletion-requests"),
    staleTime: 60_000,
  });

  const createRequest = useMutation({
    mutationFn: (data: DeleteAccountRequestFormData) =>
      apiClient.post("/iam/deletion-requests", {
        userName: data.userName,
        reason: data.reason || "Requested by account owner",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });

  const deleteRequest = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/iam/deletion-requests/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });

  const [selectedRequest, setSelectedRequest] = useState<DeleteAccountRequestItem | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const handleConfirmCancel = async (id: string) => {
    try {
      await deleteRequest.mutateAsync(id);
      toast.success("Deletion request cancelled");
    } catch {
      toast.error("Failed to cancel deletion request");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await deleteRequest.mutateAsync(id);
      toast.success("Deletion request processed");
    } catch {
      toast.error("Failed to remove deletion request");
    }
  };

  const handleAddRequest = async (data: DeleteAccountRequestFormData) => {
    try {
      await createRequest.mutateAsync(data);
      toast.success("Deletion request recorded");
    } catch {
      toast.error("Failed to submit deletion request");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Users", path: "#" },
          { title: "Delete Account Request" },
        ]}
        actions={
          <Button size="sm" onClick={() => setIsAddOpen(true)} className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium">
            <Plus className="w-4 h-4 mr-1.5" /> New Request
          </Button>
        }
      />

      <DeleteAccountRequestsTableView
        requests={requests}
        onCancelRequest={(item) => { setSelectedRequest(item); setIsCancelOpen(true); }}
        onDeleteRequest={(item) => { setSelectedRequest(item); setIsDeleteOpen(true); }}
      />

      <CancelRequestModal open={isCancelOpen} onOpenChange={setIsCancelOpen} request={selectedRequest} onConfirm={handleConfirmCancel} />
      <DeleteRequestModal open={isDeleteOpen} onOpenChange={setIsDeleteOpen} request={selectedRequest} onConfirm={handleConfirmDelete} />
      <AddDeleteRequestModal open={isAddOpen} onOpenChange={setIsAddOpen} onAdd={handleAddRequest} />
    </div>
  );
}

export default DeleteAccountRequestPage;
