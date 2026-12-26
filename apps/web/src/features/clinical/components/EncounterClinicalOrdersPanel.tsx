/**
 * @fileoverview Encounter Vitals, ICD-10 Diagnoses, Prescriptions & Lab Orders Panel
 * @module features/clinical/components/EncounterClinicalOrdersPanel
 */

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, FilePlus, FlaskConical, Pill } from "lucide-react";

import { apiClient } from "@/lib/api-client";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@elovira/ui";
import { useRecordVitals } from "@/lib/hooks/use-vitals";
import {
  useAddEncounterDiagnosis,
  useCreateEncounterLabOrder,
  useCreateEncounterPrescription,
} from "@/lib/hooks/use-ehr";
import { useTerminologyMaster } from "@/lib/hooks/use-masters";
import { mergeCurrentOption, useAdministrationRouteOptions } from "@/lib/hooks/use-master-options";

interface LabTestCatalogItem {
  id: string;
  testCode?: string;
  test_code?: string;
  testName?: string;
  test_name?: string;
}

interface Props {
  patientId: string;
  encounterId: string;
  disabled?: boolean;
}

export const EncounterClinicalOrdersPanel: React.FC<Props> = ({
  patientId,
  encounterId,
  disabled = false,
}) => {
  const recordVitals = useRecordVitals();
  const addDiagnosis = useAddEncounterDiagnosis(encounterId);
  const createRx = useCreateEncounterPrescription(encounterId);
  const createLabOrder = useCreateEncounterLabOrder(encounterId);

  const { data: labTests = [] } = useQuery<LabTestCatalogItem[]>({
    queryKey: ["clinic", "lab", "tests"],
    queryFn: () => apiClient.get<LabTestCatalogItem[]>("/clinic/lab/tests"),
  });
  const { data: icdConcepts = [] } = useTerminologyMaster("ICD-10");
  const { options: routeMasterOpts } = useAdministrationRouteOptions();

  const [bpSystolic, setBpSystolic] = useState("120");
  const [bpDiastolic, setBpDiastolic] = useState("80");
  const [pulseRate, setPulseRate] = useState("74");
  const [spo2Percent, setSpo2Percent] = useState("98");
  const [temperatureCelsius, setTemperatureCelsius] = useState("36.8");

  const [icd10Code, setIcd10Code] = useState("");
  const [diagnosisName, setDiagnosisName] = useState("");

  const [medName, setMedName] = useState("");
  const [dosage, setDosage] = useState("");
  const [routeCode, setRouteCode] = useState("ORAL");
  const [frequency, setFrequency] = useState("TID (3 times daily)");
  const [durationDays, setDurationDays] = useState("5");
  const [quantity, setQuantity] = useState("10");

  const [selectedTestId, setSelectedTestId] = useState("");
  const [labNotes, setLabNotes] = useState("");

  const handleSaveVitals = async () => {
    try {
      await recordVitals.mutateAsync({
        patientId,
        encounterId,
        bpSystolic: Number(bpSystolic) || undefined,
        bpDiastolic: Number(bpDiastolic) || undefined,
        pulseRate: Number(pulseRate) || undefined,
        spo2Percent: Number(spo2Percent) || undefined,
        temperatureCelsius: Number(temperatureCelsius) || undefined,
      });
      toast.success("Vitals recorded to patient chart");
    } catch {
      toast.error("Failed to record vitals (verify systolic > diastolic)");
    }
  };

  const handleAddDiagnosis = async () => {
    if (!icd10Code.trim() || !diagnosisName.trim()) {
      toast.error("Enter both ICD-10 code and diagnosis name");
      return;
    }
    try {
      await addDiagnosis.mutateAsync({
        icd10Code: icd10Code.trim(),
        diagnosisName: diagnosisName.trim(),
        ranking: "PRIMARY",
        certainty: "CONFIRMED",
      });
      toast.success(`Diagnosis ${icd10Code.toUpperCase()} added`);
    } catch {
      toast.error("Failed to attach ICD-10 diagnosis");
    }
  };

  const handleIssueRx = async () => {
    if (!medName.trim() || !dosage.trim() || !frequency.trim()) {
      toast.error("Medication name, dosage, and frequency are required");
      return;
    }
    try {
      await createRx.mutateAsync({
        items: [
          {
            medicationId: `med_${medName.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12)}`,
            medicationName: medName.trim(),
            dosage: dosage.trim(),
            doseUnit: "mg",
            route: routeCode || "ORAL",
            frequency: frequency.trim(),
            durationDays: Math.max(1, Number(durationDays) || 5),
            quantity: Math.max(1, Number(quantity) || 10),
          },
        ],
      });
      toast.success("Prescription issued to pharmacy queue");
    } catch {
      toast.error("Failed to issue prescription");
    }
  };

  const handleOrderLab = async () => {
    const chosenId = selectedTestId || labTests[0]?.id;
    if (!chosenId) {
      toast.error("Select a lab test from catalog");
      return;
    }
    try {
      await createLabOrder.mutateAsync({ testId: chosenId, notes: labNotes || undefined });
      toast.success("Laboratory order dispatched");
      setLabNotes("");
    } catch {
      toast.error("Failed to place lab order");
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-sm space-y-2">
        <h6 className="font-semibold flex items-center gap-1.5 m-0">
          <Activity className="w-3.5 h-3.5 text-primary" /> Record Encounter Vitals
        </h6>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <Input value={bpSystolic} onChange={(e) => setBpSystolic(e.target.value)} placeholder="Sys" aria-label="Systolic BP" className="h-8 text-xs" disabled={disabled} />
          <Input value={bpDiastolic} onChange={(e) => setBpDiastolic(e.target.value)} placeholder="Dia" aria-label="Diastolic BP" className="h-8 text-xs" disabled={disabled} />
          <Input value={pulseRate} onChange={(e) => setPulseRate(e.target.value)} placeholder="HR" aria-label="Pulse Rate" className="h-8 text-xs" disabled={disabled} />
          <Input value={spo2Percent} onChange={(e) => setSpo2Percent(e.target.value)} placeholder="SpO2%" aria-label="SpO2" className="h-8 text-xs" disabled={disabled} />
          <Input value={temperatureCelsius} onChange={(e) => setTemperatureCelsius(e.target.value)} placeholder="Temp C" aria-label="Temperature" className="h-8 text-xs" disabled={disabled} />
        </div>
        <Button type="button" size="sm" variant="outline" disabled={disabled || recordVitals.isPending} onClick={handleSaveVitals} className="h-7 text-xs">
          Save Vitals Reading
        </Button>
      </div>

      <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-sm space-y-2">
        <h6 className="font-semibold flex items-center gap-1.5 m-0">
          <FilePlus className="w-3.5 h-3.5 text-primary" /> Attach ICD-10 Diagnosis
        </h6>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Input
            list="encounter-icd10-list"
            value={icd10Code}
            onChange={(e) => {
              const code = e.target.value;
              setIcd10Code(code);
              const matched = icdConcepts.find((c) => String(c.code || "").toUpperCase() === code.trim().toUpperCase());
              if (matched?.displayName && !diagnosisName) {
                setDiagnosisName(String(matched.displayName));
              }
            }}
            placeholder="ICD-10 code (e.g. I10)"
            className="h-8 text-xs"
            disabled={disabled}
          />
          <datalist id="encounter-icd10-list">
            {icdConcepts.map((c) => (
              <option key={String(c.code)} value={String(c.code)}>
                {String(c.code)} — {String(c.displayName || c.label || "")}
              </option>
            ))}
          </datalist>
          <Input value={diagnosisName} onChange={(e) => setDiagnosisName(e.target.value)} placeholder="Diagnosis description" className="h-8 text-xs sm:col-span-2" disabled={disabled} />
        </div>
        <Button type="button" size="sm" variant="outline" disabled={disabled || addDiagnosis.isPending} onClick={handleAddDiagnosis} className="h-7 text-xs">
          Attach Diagnosis
        </Button>
      </div>

      <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-sm space-y-2">
        <h6 className="font-semibold flex items-center gap-1.5 m-0">
          <Pill className="w-3.5 h-3.5 text-primary" /> Issue e-Prescription
        </h6>
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
          <Input value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="Medication" className="h-8 text-xs sm:col-span-2" disabled={disabled} />
          <Input value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="Dose mg" className="h-8 text-xs" disabled={disabled} />
          <Select value={routeCode} onValueChange={setRouteCode} disabled={disabled}>
            <SelectTrigger className="h-8 text-xs rounded-sm">
              <SelectValue placeholder="Route" />
            </SelectTrigger>
            <SelectContent className="z-[100]">
              {mergeCurrentOption(routeMasterOpts, routeCode).map((r) => (
                <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input value={frequency} onChange={(e) => setFrequency(e.target.value)} placeholder="Frequency" className="h-8 text-xs" disabled={disabled} />
          <Input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Qty" className="h-8 text-xs" disabled={disabled} />
        </div>
        <div className="flex items-center gap-2">
          <Input value={durationDays} onChange={(e) => setDurationDays(e.target.value)} placeholder="Days" className="h-7 w-20 text-xs" disabled={disabled} />
          <Button type="button" size="sm" variant="outline" disabled={disabled || createRx.isPending} onClick={handleIssueRx} className="h-7 text-xs">
            Authorize Prescription
          </Button>
        </div>
      </div>

      <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-sm space-y-2">
        <h6 className="font-semibold flex items-center gap-1.5 m-0">
          <FlaskConical className="w-3.5 h-3.5 text-primary" /> Order Diagnostic Lab Test
        </h6>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Select
            value={labTests.length === 0 ? "__none__" : selectedTestId || labTests[0]?.id || undefined}
            onValueChange={(value) => {
              if (value !== "__none__") setSelectedTestId(value);
            }}
            disabled={disabled || labTests.length === 0}
          >
            <SelectTrigger className="h-8 text-xs rounded-sm">
              <SelectValue placeholder="Select diagnostic lab test" />
            </SelectTrigger>
            <SelectContent className="z-[100]">
              {labTests.length === 0 ? (
                <SelectItem value="__none__">No catalog lab tests loaded</SelectItem>
              ) : (
                labTests.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.testCode || t.test_code || t.id} — {t.testName || t.test_name || "Lab Test"}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <Input value={labNotes} onChange={(e) => setLabNotes(e.target.value)} placeholder="Clinical notes for lab" className="h-8 text-xs" disabled={disabled} />
        </div>
        <Button type="button" size="sm" variant="outline" disabled={disabled || createLabOrder.isPending || labTests.length === 0} onClick={handleOrderLab} className="h-7 text-xs">
          Dispatch Lab Order
        </Button>
      </div>
    </div>
  );
};
