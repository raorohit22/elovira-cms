/**
 * @file ConsultationVitalsPrescription.tsx
 * @description In-consultation vitals recording form and digital prescription drafting panel.
 *
 * @module features/doctor-portal/consultations/components/ConsultationVitalsPrescription
 */

import React, { useState } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ConsultationMedicineItem {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface ConsultationVitalsPrescriptionProps {
  vitals: {
    temp: string;
    pulse: string;
    bp: string;
    respiration: string;
  };
  medicines: ConsultationMedicineItem[];
  onSaveVitals: (vitals: { temp: string; pulse: string; bp: string; respiration: string }) => Promise<void>;
  onAddMedicine: (med: { name: string; dosage: string }) => Promise<void>;
  onRemoveMedicine: (id: string) => void;
}

export const ConsultationVitalsPrescription: React.FC<ConsultationVitalsPrescriptionProps> = ({
  vitals,
  medicines,
  onSaveVitals,
  onAddMedicine,
  onRemoveMedicine,
}) => {
  const [temp, setTemp] = useState(vitals.temp);
  const [pulse, setPulse] = useState(vitals.pulse);
  const [bp, setBp] = useState(vitals.bp);
  const [respiration, setRespiration] = useState(vitals.respiration);
  const [newMedName, setNewMedName] = useState("");
  const [newMedDosage, setNewMedDosage] = useState("");
  const [isSavingVitals, setIsSavingVitals] = useState(false);

  const handleVitalsSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingVitals(true);
    try {
      await onSaveVitals({ temp, pulse, bp, respiration });
    } finally {
      setIsSavingVitals(false);
    }
  };

  const handleMedicineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim()) return;
    await onAddMedicine({ name: newMedName, dosage: newMedDosage || "1 Tablet" });
    setNewMedName("");
    setNewMedDosage("");
  };

  return (
    <div className="space-y-4">
      {/* Vitals Form */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            Patient Vitals
          </h6>
          <Button
            type="button"
            size="sm"
            onClick={handleVitalsSave}
            disabled={isSavingVitals}
            className="h-6 px-2 text-[11px] rounded-xs bg-primary text-white font-medium"
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {isSavingVitals ? "Saving..." : "Save Vitals"}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">Temperature</label>
            <Input
              value={temp}
              onChange={(e) => setTemp(e.target.value)}
              className="h-7 text-xs rounded-xs"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Pulse Rate</label>
            <Input
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              className="h-7 text-xs rounded-xs"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Blood Pressure</label>
            <Input
              value={bp}
              onChange={(e) => setBp(e.target.value)}
              className="h-7 text-xs rounded-xs"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Respiratory Rate</label>
            <Input
              value={respiration}
              onChange={(e) => setRespiration(e.target.value)}
              className="h-7 text-xs rounded-xs"
            />
          </div>
        </div>
      </div>

      {/* Digital Prescription */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
        <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          Prescription &amp; Orders
        </h6>

        <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
          {medicines.map((m) => (
            <div
              key={m.id}
              className="p-2 rounded-xs border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                  {m.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate mb-0">
                  {m.dosage} • {m.frequency} • {m.duration}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-slate-400 hover:text-rose-600"
                onClick={() => onRemoveMedicine(m.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>

        {/* Quick Add Form */}
        <form onSubmit={handleMedicineSubmit} className="flex gap-2">
          <Input
            placeholder="Medicine Name (e.g. Lipitor)"
            value={newMedName}
            onChange={(e) => setNewMedName(e.target.value)}
            className="h-7 text-xs rounded-xs flex-1"
          />
          <Input
            placeholder="Dosage"
            value={newMedDosage}
            onChange={(e) => setNewMedDosage(e.target.value)}
            className="h-7 text-xs rounded-xs w-24"
          />
          <Button
            type="submit"
            size="sm"
            className="h-7 px-2.5 text-xs rounded-xs bg-primary text-white shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
};
