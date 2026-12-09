/**
 * @file index.tsx
 * @description Clinic Assets directory route component wired to `/clinic/assets`.
 * @module routes/clinic/assets/index
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { AssetTableView } from "@/features/assets/components/AssetTableView";
import { AddAssetModal } from "@/features/assets/components/AddAssetModal";
import { EditAssetModal } from "@/features/assets/components/EditAssetModal";
import type { Asset, AssetCondition, AssetFormData, AssetStatus } from "@/features/assets/types/asset";
import { useAssetMutations, useClinicAssets, type ApiAssetRow } from "@/lib/hooks/use-hrm";

function adaptApiAsset(a: ApiAssetRow): Asset {
  const years = Math.max(1, Math.round((a.useful_life_months || 36) / 12));
  const purchase = new Date(a.purchase_date || Date.now());
  const expiry = new Date(purchase);
  expiry.setFullYear(purchase.getFullYear() + years);

  const statusRaw = a.approval_status || a.status;
  const status: AssetStatus =
    statusRaw === "Returned" ? "Returned" : statusRaw === "Pending" ? "Pending" : "Approved";

  return {
    id: a.id,
    assetId: a.asset_code,
    assetName: a.asset_name,
    user: {
      id: a.assignee_user_id || "",
      name: a.assignee_name || "Unassigned",
      avatar: a.assignee_avatar || "",
      email: a.assignee_email || undefined,
    },
    purchaseDate: format(purchase, "dd MMM yyyy"),
    purchaseFrom: a.purchase_from || "—",
    manufacturer: a.manufacturer || "—",
    model: a.model || a.category || "—",
    serialNumber: a.serial_number || a.asset_code,
    supplier: a.supplier || "—",
    condition: (a.asset_condition as AssetCondition) || "Good one",
    warranty: a.warranty || `${years} Years`,
    warrantyEnd: a.warranty_end || format(expiry, "dd MMM yyyy"),
    amount: Number(a.purchase_cost || 0),
    status,
    description: a.description || `${a.asset_name} [${a.category || "Asset"}]`,
  };
}

function AssetsPage() {
  const { data: apiAssets = [] } = useClinicAssets();
  const { create, update, remove } = useAssetMutations();
  const assets = useMemo(() => apiAssets.map(adaptApiAsset), [apiAssets]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  const handleAddAsset = async (formData: AssetFormData) => {
    try {
      await create.mutateAsync({ ...formData });
      toast.success("Asset registered");
    } catch {
      toast.error("Failed to create asset");
    }
  };

  const handleSaveEdit = async (updatedAsset: Asset) => {
    try {
      await update.mutateAsync({
        id: updatedAsset.id,
        assetName: updatedAsset.assetName,
        userId: updatedAsset.user.id,
        userName: updatedAsset.user.name,
        manufacturer: updatedAsset.manufacturer,
        model: updatedAsset.model,
        serialNumber: updatedAsset.serialNumber,
        amount: updatedAsset.amount,
        status: updatedAsset.status,
        description: updatedAsset.description,
      });
      toast.success("Asset updated");
      setSelectedAsset(null);
    } catch {
      toast.error("Failed to update asset");
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedAsset) return;
    try {
      await remove.mutateAsync(selectedAsset.id);
      toast.success("Asset removed");
      setIsDeleteModalOpen(false);
      setSelectedAsset(null);
    } catch {
      toast.error("Failed to delete asset");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Assets" }]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Asset
          </Button>
        }
      />

      <AssetTableView
        assets={assets}
        onEdit={(asset) => {
          setSelectedAsset(asset);
          setIsEditModalOpen(true);
        }}
        onDelete={(asset) => {
          setSelectedAsset(asset);
          setIsDeleteModalOpen(true);
        }}
      />

      <AddAssetModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={handleAddAsset} />
      <EditAssetModal
        isOpen={isEditModalOpen}
        asset={selectedAsset}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedAsset(null);
        }}
        onSave={handleSaveEdit}
      />
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedAsset(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure you want to delete this asset?"
      />
    </div>
  );
}

export default AssetsPage;
