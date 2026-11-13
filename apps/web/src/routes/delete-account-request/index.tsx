/**
 * @file index.tsx
 * @description Administration - Delete Account Request route orchestrator matching delete-account-request.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Administration / Users / Delete Account Request"
 * - "+ New Request" action button with consistent rounded-sm and shadow-xs design tokens
 * - Interactive DeleteAccountRequestsTableView data grid with sorting, pagination, and row action menus
 * - Centered Dialog confirmation modals for Cancel and Delete account requests
 * - Add request modal for submitting new deletion requests
 *
 * @module routes/delete-account-request/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteAccountRequestsTableView } from "@/features/administration/delete-account-requests/components/DeleteAccountRequestsTableView";
import { CancelRequestModal } from "@/features/administration/delete-account-requests/components/CancelRequestModal";
import { DeleteRequestModal } from "@/features/administration/delete-account-requests/components/DeleteRequestModal";
import { AddDeleteRequestModal } from "@/features/administration/delete-account-requests/components/AddDeleteRequestModal";
import { INITIAL_DELETE_REQUESTS } from "@/features/administration/delete-account-requests/data/mock-delete-requests";
import type {
  DeleteAccountRequestItem,
  DeleteAccountRequestFormData,
} from "@/features/administration/delete-account-requests/types/delete-request";
import defaultUserAvatar from "@/assets/img/users/user-01.jpg";

export const Route = createFileRoute("/delete-account-request/")({
  component: DeleteAccountRequestPage,
});

function DeleteAccountRequestPage() {
  const [requests, setRequests] = useState<DeleteAccountRequestItem[]>(
    INITIAL_DELETE_REQUESTS
  );
  const [selectedRequest, setSelectedRequest] =
    useState<DeleteAccountRequestItem | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Trigger Cancel Request Confirmation
  const handleTriggerCancel = (item: DeleteAccountRequestItem) => {
    setSelectedRequest(item);
    setIsCancelOpen(true);
  };

  // Trigger Delete Confirmation
  const handleTriggerDelete = (item: DeleteAccountRequestItem) => {
    setSelectedRequest(item);
    setIsDeleteOpen(true);
  };

  // Confirm Cancellation (updates or removes the pending deletion request)
  const handleConfirmCancel = (id: string) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Unavailable" } : item
      )
    );
  };

  // Confirm Permanent Deletion of the User Account
  const handleConfirmDelete = (id: string) => {
    setRequests((prev) => prev.filter((item) => item.id !== id));
  };

  // Add New Delete Request
  const handleAddRequest = (data: DeleteAccountRequestFormData) => {
    const newRequest: DeleteAccountRequestItem = {
      id: `req-${Date.now()}`,
      userId: `usr-${Date.now().toString().slice(-4)}`,
      userName: data.userName,
      userAvatar: defaultUserAvatar,
      requisitionDate: data.requisitionDate,
      deleteRequestDate: data.deleteRequestDate,
      status: data.status,
      reason: data.reason,
    };
    setRequests((prev) => [newRequest, ...prev]);
  };

  return (
    <div className="w-full space-y-4">
      {/* Clean Page Header with Breadcrumbs & Action Button */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Users", path: "#" },
          { title: "Delete Account Request" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Request
          </Button>
        }
      />

      {/* Delete Account Requests TanStack Data Table */}
      <DeleteAccountRequestsTableView
        requests={requests}
        onCancelRequest={handleTriggerCancel}
        onDeleteRequest={handleTriggerDelete}
      />

      {/* Cancel Confirmation Dialog Modal (#cancel_request) */}
      <CancelRequestModal
        request={selectedRequest}
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        onConfirm={handleConfirmCancel}
      />

      {/* Delete Confirmation Dialog Modal (#delete_request) */}
      <DeleteRequestModal
        request={selectedRequest}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />

      {/* Add Delete Request Dialog Modal */}
      <AddDeleteRequestModal
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        onAdd={handleAddRequest}
      />
    </div>
  );
}
