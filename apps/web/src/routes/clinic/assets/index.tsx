/**
 * @file index.tsx
 * @description Clinic Assets directory route component matching assets.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and "Add Asset" action button
 * - Data table view with Asset ID, User avatar, Warranty, Value, and Status badges
 * - Add Asset modal dialog (#add_asset)
 * - Edit Asset modal dialog (#edit_asset)
 * - Delete Confirmation modal dialog (#delete_modal)
 * - Uses shared Modal primitive with smooth centered animation and elevated selects.
 *
 * @module routes/clinic/assets/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { AssetTableView } from "@/features/assets/components/AssetTableView";
import { AddAssetModal } from "@/features/assets/components/AddAssetModal";
import { EditAssetModal } from "@/features/assets/components/EditAssetModal";
import { INITIAL_ASSETS, PREDEFINED_ASSET_USERS } from "@/features/assets/data/mock-assets";
import type { Asset, AssetFormData } from "@/features/assets/types/asset";

export const Route = createFileRoute("/clinic/assets/")({
  component: AssetsPage,
});

function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  // Handle Add New Asset
  const handleAddAsset = (formData: AssetFormData) => {
    const selectedUser = PREDEFINED_ASSET_USERS.find((u) => u.id === formData.userId) || {
      id: formData.userId,
      name: formData.userName || "Clinic Staff",
      avatar: formData.userAvatar || PREDEFINED_ASSET_USERS[0].avatar,
    };

    const nextNumber = assets.length + 1;
    const paddedIndex = nextNumber < 10 ? `00${nextNumber}` : `0${nextNumber}`;

    const newAsset: Asset = {
      id: `ast-${Date.now()}`,
      assetId: `#AST${paddedIndex}`,
      assetName: formData.assetName,
      user: selectedUser,
      purchaseDate: formData.purchaseDate,
      purchaseFrom: formData.purchaseFrom,
      manufacturer: formData.manufacturer,
      model: formData.model,
      serialNumber: formData.serialNumber,
      supplier: formData.supplier,
      condition: formData.condition,
      warranty: formData.warranty,
      warrantyEnd: formData.warrantyEnd || "30 Mar 2028",
      amount: formData.amount,
      status: formData.status || "Approved",
      description: formData.description,
    };

    setAssets((prev) => [newAsset, ...prev]);
  };

  // Open Edit Modal
  const handleOpenEdit = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsEditModalOpen(true);
  };

  // Handle Save Edit
  const handleSaveEdit = (updatedAsset: Asset) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === updatedAsset.id ? updatedAsset : a))
    );
    setSelectedAsset(null);
  };

  // Open Delete Modal
  const handleOpenDelete = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (selectedAsset) {
      setAssets((prev) => prev.filter((a) => a.id !== selectedAsset.id));
      setIsDeleteModalOpen(false);
      setSelectedAsset(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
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

      {/* Main Table */}
      <AssetTableView
        assets={assets}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Add Asset Modal */}
      <AddAssetModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddAsset}
      />

      {/* Edit Asset Modal */}
      <EditAssetModal
        isOpen={isEditModalOpen}
        asset={selectedAsset}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedAsset(null);
        }}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedAsset(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete?"
      />
    </div>
  );
}

export default AssetsPage;
