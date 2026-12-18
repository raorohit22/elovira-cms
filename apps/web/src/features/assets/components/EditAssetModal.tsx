/**
 * @file EditAssetModal.tsx
 * @description Modal dialog for updating existing Clinic Assets matching #edit_asset in assets.html.
 *
 * Implements:
 * - Pre-populates all asset specifications and details
 * - User reassignment with avatar thumbnails
 * - Elevated Radix selects (z-[1100])
 * - Save changes validation and submission
 * - Shared enterprise Modal dialog primitive
 *
 * @module features/assets/components/EditAssetModal
 */

import React, { useMemo, useState } from "react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Label,
} from "@elovira/ui";
import { useClinicStaffList } from "@/lib/hooks/use-hrm";
import type { Asset, AssetCondition, AssetStatus } from "../types/asset";

export interface EditAssetModalProps {
  isOpen: boolean;
  asset: Asset | null;
  onClose: () => void;
  onSave: (updatedAsset: Asset) => void;
}

export const EditAssetModal: React.FC<EditAssetModalProps> = ({
  isOpen,
  asset,
  onClose,
  onSave,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Edit Asset"
    className="sm:max-w-2xl flex flex-col overflow-hidden max-h-[90vh]"
  >
    {isOpen ? (
      <EditAssetForm
        key={asset?.id ?? "empty"}
        asset={asset}
        onClose={onClose}
        onSave={onSave}
      />
    ) : null}
  </Modal>
);

const EditAssetForm: React.FC<Omit<EditAssetModalProps, "isOpen">> = ({
  asset,
  onClose,
  onSave,
}) => {
  const { data: staffRows = [] } = useClinicStaffList();
  const assetUsers = useMemo(
    () =>
      staffRows.map((s) => ({
        id: s.id,
        name: `${s.first_name} ${s.last_name}`.trim() || s.employee_number,
        avatar: s.avatar_url || "",
        email: s.email,
      })),
    [staffRows],
  );

  const [assetName, setAssetName] = useState(asset?.assetName ?? "");
  const [selectedUserId, setSelectedUserId] = useState(asset?.user.id ?? "");
  const [purchaseDate, setPurchaseDate] = useState(asset?.purchaseDate ?? "");
  const [purchaseFrom, setPurchaseFrom] = useState(asset?.purchaseFrom || "");
  const [manufacturer, setManufacturer] = useState(asset?.manufacturer || "");
  const [model, setModel] = useState(asset?.model || "");
  const [serialNumber, setSerialNumber] = useState(asset?.serialNumber || "");
  const [supplier, setSupplier] = useState(asset?.supplier || "New one");
  const [condition, setCondition] = useState<AssetCondition>(asset?.condition || "Good one");
  const [warranty, setWarranty] = useState(asset?.warranty ?? "");
  const warrantyEnd = asset?.warrantyEnd ?? "";
  const [amount, setAmount] = useState<number | string>(asset?.amount ?? 0);
  const [status, setStatus] = useState<AssetStatus>(asset?.status ?? "Approved");
  const [description, setDescription] = useState(asset?.description || "");

  const userId = selectedUserId || assetUsers[0]?.id || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asset || !assetName.trim()) return;

    const selectedUser = assetUsers.find((u) => u.id === userId) || asset.user;

    onSave({
      ...asset,
      assetName: assetName.trim(),
      user: {
        id: selectedUser.id,
        name: selectedUser.name,
        avatar: selectedUser.avatar,
        email: selectedUser.email,
      },
      purchaseDate,
      purchaseFrom: purchaseFrom.trim(),
      manufacturer: manufacturer.trim(),
      model: model.trim(),
      serialNumber: serialNumber.trim(),
      supplier,
      condition,
      warranty,
      warrantyEnd: warrantyEnd || asset.warrantyEnd,
      amount: Number(amount) || 0,
      status,
      description: description.trim(),
    });

    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        {/* Form Body with scroll */}
        <div className="px-6 py-4 overflow-y-auto space-y-4 max-h-[calc(90vh-130px)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Asset Name */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Asset Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. VitalScan Monitor"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Asset User */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Asset User <span className="text-rose-500">*</span>
              </Label>
              <Select value={userId} onValueChange={setSelectedUserId}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select User" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {assetUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="w-5 h-5 rounded-full shrink-0">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback className="text-[10px]">
                            {user.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span>{user.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Purchase Date */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Purchase Date <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="dd/mm/yyyy"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Purchase From */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Purchase From <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. Medical Express Ltd"
                value={purchaseFrom}
                onChange={(e) => setPurchaseFrom(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Manufacturer */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Manufacturer <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. Endosys"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Model */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Model <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. CareKIT Pro"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Serial Number */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Serial Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. ENW12547E789"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Supplier */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Supplier <span className="text-rose-500">*</span>
              </Label>
              <Select value={supplier} onValueChange={setSupplier}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select Supplier" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="New one">New one</SelectItem>
                  <SelectItem value="Old one">Old one</SelectItem>
                  <SelectItem value="Recent one">Recent one</SelectItem>
                  <SelectItem value="Endosys Customization">Endosys Customization</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Condition */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Condition <span className="text-rose-500">*</span>
              </Label>
              <Select value={condition} onValueChange={(val) => setCondition(val as AssetCondition)}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select Condition" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Good one">Good one</SelectItem>
                  <SelectItem value="Old one">Old one</SelectItem>
                  <SelectItem value="Recent one">Recent one</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Warranty */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Warranty <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. 3 Years"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Value (Amount) */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Value ($) <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                type="number"
                min="0"
                step="any"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>

            {/* Status */}
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Status <span className="text-rose-500">*</span>
              </Label>
              <Select value={status} onValueChange={(val) => setStatus(val as AssetStatus)}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Returned">Returned</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Description <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              required
              rows={3}
              placeholder="Clinical asset specifications, maintenance history, or operational notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm rounded-sm resize-none"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Save Changes
          </Button>
        </div>
      </form>
  );
};
