/**
 * @file DiabetesCareView.tsx
 * @description Diabetes Chronic Care Registry & Glycemic Telemetry Console wired to `/clinic/diabetes/*`.
 *
 * @module features/specialty-clinical/components/DiabetesCareView
 */

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Droplet, Plus, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { apiClient } from "@/lib/api-client";

interface PatientLite {
  id: string;
  first_name: string;
  last_name: string;
  mrn: string;
}

interface PractitionerLite {
  id: string;
  first_name: string;
  last_name: string;
}

interface DiabetesProfileRow {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_mrn: string;
  diabetes_type: string;
  target_hba1c_percentage: string | number;
  current_regimen: string;
  attending_diabetologist_name: string;
  last_foot_exam_date: string | null;
  last_retinal_exam_date: string | null;
  status: string;
}

interface GlycemicLogRow {
  id: string;
  patient_id: string;
  measured_at: string;
  reading_type: string;
  glucose_value_mg_dl: string | number;
  insulin_dose_units: string | number | null;
  flag: string;
  clinical_action_recommended: string;
}

export const DiabetesCareView: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: profiles = [] } = useQuery<DiabetesProfileRow[]>({
    queryKey: ["diabetes-profiles"],
    queryFn: () => apiClient.get<DiabetesProfileRow[]>("/clinic/diabetes/profiles"),
  });
  const { data: logs = [] } = useQuery<GlycemicLogRow[]>({
    queryKey: ["diabetes-logs"],
    queryFn: () => apiClient.get<GlycemicLogRow[]>("/clinic/diabetes/logs"),
  });
  const { data: patients = [] } = useQuery<PatientLite[]>({
    queryKey: ["clinic-patients-lite"],
    queryFn: () => apiClient.get<PatientLite[]>("/clinic/patients"),
  });
  const { data: practitioners = [] } = useQuery<PractitionerLite[]>({
    queryKey: ["clinic-practitioners-lite"],
    queryFn: () => apiClient.get<PractitionerLite[]>("/clinic/practitioners"),
  });

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [diabetesType, setDiabetesType] = useState("TYPE_2");
  const [regimen, setRegimen] = useState("Metformin 500mg BID");
  const [targetHba1c, setTargetHba1c] = useState("6.8");

  const [logPatientId, setLogPatientId] = useState("");
  const [readingType, setReadingType] = useState("FASTING");
  const [glucoseVal, setGlucoseVal] = useState("118");
  const [insulinDose, setInsulinDose] = useState("");

  const enrollMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/clinic/diabetes/profiles", {
        patientId: patientId || patients[0]?.id,
        attendingDiabetologistId: doctorId || practitioners[0]?.id,
        diabetesType,
        currentRegimen: regimen,
        targetHba1cPercentage: Number(targetHba1c) || 7.0,
      }),
    onSuccess: () => {
      setErrMsg(null);
      setEnrollOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["diabetes-profiles"] });
      void queryClient.invalidateQueries({ queryKey: ["clinical-insights"] });
    },
    onError: (err) => setErrMsg(err instanceof Error ? err.message : "Failed to enroll patient."),
  });

  const recordExamsMutation = useMutation({
    mutationFn: (id: string) => {
      const today = new Date().toISOString().slice(0, 10);
      return apiClient.patch(`/clinic/diabetes/profiles/${id}`, {
        lastFootExamDate: today,
        lastRetinalExamDate: today,
      });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["diabetes-profiles"] }),
  });

  const logMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/clinic/diabetes/logs", {
        patientId: logPatientId || profiles[0]?.patient_id || patients[0]?.id,
        readingType,
        glucoseValueMgDl: Number(glucoseVal),
        insulinDoseUnits: insulinDose ? Number(insulinDose) : undefined,
      }),
    onSuccess: () => {
      setErrMsg(null);
      setLogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["diabetes-logs"] });
      void queryClient.invalidateQueries({ queryKey: ["clinical-insights"] });
    },
    onError: (err) => setErrMsg(err instanceof Error ? err.message : "Failed to record glycemic log."),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2">
          <Droplet className="h-5 w-5 text-primary" />
          <div>
            <h5 className="text-sm font-bold">Diabetes Chronic Care & Glycemic Monitoring</h5>
            <p className="text-xs text-muted-foreground">HbA1c targets, preventive retinal/foot exams, and real-time capillary glucose flagging</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setLogOpen(true)} className="text-xs h-8">
            <Activity className="h-3.5 w-3.5 mr-1" /> Record Glucose Reading
          </Button>
          <Button size="sm" onClick={() => setEnrollOpen(true)} className="bg-primary text-white text-xs h-8">
            <Plus className="h-3.5 w-3.5 mr-1" /> Enroll Patient
          </Button>
        </div>
      </div>

      {errMsg && <div className="rounded-xs border border-rose-300 bg-rose-50 p-2 text-xs text-rose-700">{errMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
          <h6 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Enrolled Care Registry ({profiles.length})</h6>
          {profiles.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">No patients enrolled yet.</p>
          ) : (
            <div className="space-y-2">
              {profiles.map((p) => (
                <div key={p.id} className="rounded-xs border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{p.patient_name} ({p.patient_mrn})</span>
                    <Badge variant="outline" className="text-[10px]">{p.diabetes_type} · HbA1c Target {p.target_hba1c_percentage}%</Badge>
                  </div>
                  <div className="text-muted-foreground">Regimen: {p.current_regimen} · {p.attending_diabetologist_name}</div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px]">
                      Foot: {p.last_foot_exam_date ? String(p.last_foot_exam_date).slice(0, 10) : "Overdue"} · Retinal:{" "}
                      {p.last_retinal_exam_date ? String(p.last_retinal_exam_date).slice(0, 10) : "Overdue"}
                    </span>
                    <Button type="button" size="sm" variant="outline" onClick={() => recordExamsMutation.mutate(p.id)} className="h-6 text-[11px]">
                      <UserCheck className="h-3 w-3 mr-1" /> Mark Exams Done
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
          <h6 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Recent Point-of-Care Glycemic Logs</h6>
          {logs.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">No glycemic readings recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((g) => (
                <div key={g.id} className="rounded-xs border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{g.glucose_value_mg_dl} mg/dL ({g.reading_type})</span>
                    <Badge variant={g.flag === "IN_RANGE" ? "secondary" : "destructive"} className="text-[10px]">{g.flag}</Badge>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">{g.clinical_action_recommended}</div>
                  <div className="text-[10px] text-muted-foreground">{new Date(g.measured_at).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={enrollOpen} onClose={() => setEnrollOpen(false)} title="Enroll Patient in Diabetes Care" className="max-w-md">
        <form onSubmit={(e) => { e.preventDefault(); enrollMutation.mutate(); }} className="space-y-3">
          <div>
            <label className="text-xs font-semibold">Patient</label>
            <select value={patientId || patients[0]?.id || ""} onChange={(e) => setPatientId(e.target.value)} className="mt-1 h-9 w-full rounded-xs border px-2 text-xs bg-background">
              {patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.mrn})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold">Diabetologist</label>
            <select value={doctorId || practitioners[0]?.id || ""} onChange={(e) => setDoctorId(e.target.value)} className="mt-1 h-9 w-full rounded-xs border px-2 text-xs bg-background">
              {practitioners.map((d) => <option key={d.id} value={d.id}>Dr. {d.first_name} {d.last_name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold">Type</label>
              <select value={diabetesType} onChange={(e) => setDiabetesType(e.target.value)} className="mt-1 h-9 w-full rounded-xs border px-2 text-xs bg-background">
                <option value="TYPE_2">Type 2</option>
                <option value="TYPE_1">Type 1</option>
                <option value="GESTATIONAL">Gestational</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Target HbA1c (%)</label>
              <Input type="number" step="0.1" value={targetHba1c} onChange={(e) => setTargetHba1c(e.target.value)} className="mt-1 h-9 text-xs" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold">Current Regimen</label>
            <Input required value={regimen} onChange={(e) => setRegimen(e.target.value)} className="mt-1 h-9 text-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEnrollOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-primary text-white">Enroll</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={logOpen} onClose={() => setLogOpen(false)} title="Record Glycemic Measurement" className="max-w-md">
        <form onSubmit={(e) => { e.preventDefault(); logMutation.mutate(); }} className="space-y-3">
          <div>
            <label className="text-xs font-semibold">Enrolled Patient</label>
            <select value={logPatientId || profiles[0]?.patient_id || ""} onChange={(e) => setLogPatientId(e.target.value)} className="mt-1 h-9 w-full rounded-xs border px-2 text-xs bg-background">
              {profiles.map((p) => <option key={p.patient_id} value={p.patient_id}>{p.patient_name} ({p.patient_mrn})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-semibold">Reading</label>
              <select value={readingType} onChange={(e) => setReadingType(e.target.value)} className="mt-1 h-9 w-full rounded-xs border px-2 text-xs bg-background">
                <option value="FASTING">Fasting</option>
                <option value="POSTPRANDIAL">Postprandial</option>
                <option value="RANDOM">Random</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Glucose mg/dL</label>
              <Input type="number" required value={glucoseVal} onChange={(e) => setGlucoseVal(e.target.value)} className="mt-1 h-9 text-xs" />
            </div>
            <div>
              <label className="text-xs font-semibold">Insulin (U)</label>
              <Input type="number" value={insulinDose} onChange={(e) => setInsulinDose(e.target.value)} className="mt-1 h-9 text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setLogOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-primary text-white">Log Reading</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
