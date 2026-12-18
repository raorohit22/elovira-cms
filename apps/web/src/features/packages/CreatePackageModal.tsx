import React, { useState } from "react";
import { Modal, Button, Input, Label } from "@elovira/ui";

interface PackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    category: string;
    specialty: string;
    validityDays: number;
    basePrice: number;
    packagePrice: number;
    taxRate: number;
    inclusions: Array<{ itemType: string; itemCode: string; itemName: string; quantity: number }>;
  }) => Promise<void>;
}

/** Modal form to author a clinical service bundle / health checkup package. */
export const CreatePackageModal: React.FC<PackageModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("HEALTH_CHECKUP");
  const [specialty, setSpecialty] = useState("General Medicine");
  const [validityDays, setValidityDays] = useState("90");
  const [basePrice, setBasePrice] = useState("300");
  const [packagePrice, setPackagePrice] = useState("240");
  const [taxRate, setTaxRate] = useState("5");
  const [includedSessionName, setIncludedSessionName] = useState("Specialist Consultation & Lab Panel");
  const [includedQty, setIncludedQty] = useState("3");

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSubmit({
      name: name.trim(),
      category,
      specialty,
      validityDays: Number(validityDays) || 90,
      basePrice: Number(basePrice) || 0,
      packagePrice: Number(packagePrice) || 0,
      taxRate: Number(taxRate) || 0,
      inclusions: [
        {
          itemType: "CONSULTATION",
          itemCode: "SESSION-01",
          itemName: includedSessionName.trim() || "Package Session",
          quantity: Number(includedQty) || 1,
        },
      ],
    });
    setName("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Service Package" className="max-w-md">
      <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
        <div>
          <Label className="font-medium block mb-1">Package Name *</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Executive Cardiac Wellness Plan" required className="h-8.5 text-xs" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="font-medium block mb-1">Category</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} className="h-8.5 text-xs" />
          </div>
          <div>
            <Label className="font-medium block mb-1">Specialty</Label>
            <Input value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="h-8.5 text-xs" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="font-medium block mb-1">Base ($)</Label>
            <Input type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="h-8.5 text-xs" />
          </div>
          <div>
            <Label className="font-medium block mb-1">Bundle ($)</Label>
            <Input type="number" value={packagePrice} onChange={(e) => setPackagePrice(e.target.value)} className="h-8.5 text-xs" />
          </div>
          <div>
            <Label className="font-medium block mb-1">Tax (%)</Label>
            <Input type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="h-8.5 text-xs" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <Label className="font-medium block mb-1">Included Entitlement Item</Label>
            <Input value={includedSessionName} onChange={(e) => setIncludedSessionName(e.target.value)} className="h-8.5 text-xs" />
          </div>
          <div>
            <Label className="font-medium block mb-1">Sessions</Label>
            <Input type="number" min="1" value={includedQty} onChange={(e) => setIncludedQty(e.target.value)} className="h-8.5 text-xs" />
          </div>
        </div>
        <div>
          <Label className="font-medium block mb-1">Validity (Days)</Label>
          <Input type="number" min="1" value={validityDays} onChange={(e) => setValidityDays(e.target.value)} className="h-8.5 text-xs" />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" className="bg-primary text-white">Save Package</Button>
        </div>
      </form>
    </Modal>
  );
};
