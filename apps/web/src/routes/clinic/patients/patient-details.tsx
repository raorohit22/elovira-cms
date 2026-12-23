/**
 * Clinic Patient Details & Longitudinal EHR Profile Route
 * @module routes/clinic/patients/patient-details
 */

import { Link, useSearchParams } from "react-router";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  ChevronLeft,
  Droplet,
  Heart,
  Loader2,
  MapPin,
  Phone,
  Printer,
  Stethoscope,
} from "lucide-react";

import {
  Button,
  Badge,
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@elovira/ui";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";
import {
  usePatient,
  usePatientEhr,
  usePatients,
} from "@/lib/hooks/use-patients";
import { useMedicalHistory, usePatientEncounters, type Encounter } from "@/lib/hooks/use-ehr";
import { formatMachineLabel, formatStatusText } from "@/lib/display-labels";
import { EncounterWorkspace } from "@/features/clinical/components/EncounterWorkspace";
import { BreakGlassModal } from "@/features/clinic/patients/components/BreakGlassModal";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useRecordVisitTracker } from "@/features/global-search/hooks/useRecordVisitTracker";
import defaultAvatar from "@/assets/img/users/user-08.jpg";

interface EhrSummaryView {
  encountersCount: number;
  latestVitals?: {
    bpSystolic?: number;
    bpDiastolic?: number;
    pulseRate?: number;
    spo2Percent?: number;
    bmi?: number;
  };
  allPrescriptions?: Array<{ id: string; prescriptionNumber: string; status: string; createdAt: string }>;
  allLabOrders?: Array<{ id: string; orderNumber: string; status: string; resultValue?: string }>;
  billingSummary?: { invoicesCount: number; outstandingBalance: number };
}

export default function PatientDetailsPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id") || undefined;
  const { data: fallbackList = [] } = usePatients(1, 1);
  const resolvedId = id || fallbackList[0]?.id || "";

  const { data: patient, isLoading, isError, refetch } = usePatient(resolvedId);
  const { data: ehrRaw } = usePatientEhr(resolvedId);
  const { data: encounters = [] } = usePatientEncounters(resolvedId);
  const { data: medHistory } = useMedicalHistory(resolvedId);

  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [selectedEncounter, setSelectedEncounter] = useState<Encounter | null>(null);
  const [breakGlassOpen, setBreakGlassOpen] = useState(false);
  const [printSummaryOpen, setPrintSummaryOpen] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const ehr = ehrRaw as EhrSummaryView | undefined;

  const visitPayload = useMemo(
    () =>
      patient
        ? {
            entityType: "patient" as const,
            entityId: patient.id,
            category: "patients" as const,
            title: `${patient.firstName} ${patient.lastName}`.trim(),
            subtitle: `MRN: ${patient.mrn}`,
            code: patient.mrn,
            status: patient.isActive ? "Active" : "Inactive",
            href: `/clinic/patients/patient-details?id=${encodeURIComponent(patient.id)}`,
            requiredPermissions: ["clinic:patients:read"],
          }
        : null,
    [patient],
  );
  useRecordVisitTracker(visitPayload, Boolean(patient));

  if (isLoading || (!id && !fallbackList.length)) {
    return (
      <div className="flex items-center justify-center py-14 text-xs text-muted-foreground gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-primary" /> Loading patient clinical record...
      </div>
    );
  }

  if (isError || !patient) {
    return (
      <div className="space-y-3">
        <div className="p-6 border border-rose-200 rounded-sm bg-rose-50/50 text-xs flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-rose-700">
            <AlertCircle className="w-4 h-4" /> Patient record could not be loaded or is restricted to assigned clinicians.
          </span>
          <div className="flex gap-2">
            {resolvedId && (
              <PermissionGate permission="clinic:encounters:write">
                <Button size="sm" variant="outline" className="border-amber-400 text-amber-700" onClick={() => setBreakGlassOpen(true)}>
                  Emergency Break-Glass Access
                </Button>
              </PermissionGate>
            )}
            <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
            <Button asChild size="sm"><Link to="/clinic/patients">Back to Patients</Link></Button>
          </div>
        </div>
        {resolvedId && (
          <BreakGlassModal open={breakGlassOpen} onOpenChange={setBreakGlassOpen} patientId={resolvedId} onActivated={() => void refetch()} />
        )}
      </div>
    );
  }

  const fullName = `${patient.firstName} ${patient.lastName}`;
  const age = patient.dateOfBirth
    ? Math.max(0, Math.floor((nowMs - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)))
    : 0;
  const latestVitals = ehr?.latestVitals;
  const allergies = medHistory?.allergies || [];

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="rounded-sm h-8 px-2 text-xs font-semibold text-slate-500">
          <Link to="/clinic/patients">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Patients
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <PermissionGate permission="documents:print">
            <Button size="sm" variant="outline" onClick={() => setPrintSummaryOpen(true)} className="rounded-sm text-xs">
              <Printer className="w-3.5 h-3.5 mr-1.5" /> Print Summary
            </Button>
          </PermissionGate>
          <PermissionGate permission="clinic:encounters:write">
            <Button size="sm" variant="outline" onClick={() => setBreakGlassOpen(true)} className="rounded-sm border-amber-300 text-amber-700 text-xs">
              Break-Glass Access
            </Button>
          </PermissionGate>
          <PermissionGate permission="clinic:encounters:write">
            <Button
              size="sm"
              onClick={() => {
                setSelectedEncounter(encounters.find((e) => e.status === "IN_PROGRESS") || null);
                setWorkspaceOpen(true);
              }}
              className="rounded-sm bg-primary text-white text-xs"
            >
              <Stethoscope className="w-3.5 h-3.5 mr-1.5" /> Start / Resume Encounter
            </Button>
          </PermissionGate>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Avatar className="w-16 h-16 rounded-sm border">
            <AvatarImage src={defaultAvatar} alt={fullName} />
            <AvatarFallback>{fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-primary">{patient.mrn}</span>
              <Badge variant="outline" className="text-xs rounded-sm">
                {patient.isActive ? "Active" : "Archived"}
              </Badge>
            </div>
            <h4 className="text-lg font-bold m-0">{fullName}</h4>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {[patient.address, patient.city].filter(Boolean).join(", ") || "No address on file"}</span>
              <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {patient.phone}</span>
              <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> DOB: {patient.dateOfBirth}</span>
            </div>
          </div>
        </div>
        <PermissionGate permission="clinic:appointments:write">
          <Button asChild size="sm" variant="outline" className="rounded-sm text-xs">
            <Link to="/receptionist-new-appointment">Book Appointment</Link>
          </Button>
        </PermissionGate>
      </div>

      {printSummaryOpen && (
        <PrintPreviewDialog
          isOpen={printSummaryOpen}
          onClose={() => setPrintSummaryOpen(false)}
          title={`Patient Visit Summary — ${fullName}`}
          renderRequest={{
            documentType: "patient_visit_summary",
            templateCode: "PATIENT_SUMMARY",
            entityId: patient.id,
            context: {
              patient: {
                name: fullName,
                mrn: patient.mrn,
                gender: patient.gender || "-",
                dob: patient.dateOfBirth || "-",
                phone: patient.phone || "-",
                email: patient.email || "-",
                city: patient.city || "-",
              },
              document: { number: patient.mrn, date: new Date().toISOString(), title: `Patient Summary — ${fullName}` },
              items: encounters.slice(0, 10).map((enc) => ({
                date: enc.startTime ? new Date(enc.startTime).toISOString().slice(0, 10) : "-",
                summary: enc.chiefComplaint || enc.encounterNumber || "Consultation",
                clinician: enc.practitionerId || "Clinician",
                status: formatStatusText(enc.status),
              })),
            },
          }}
        />
      )}

      {allergies.length > 0 && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-sm flex items-center gap-2 flex-wrap text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-semibold text-rose-700 dark:text-rose-400">Active Allergy Alerts:</span>
          {allergies.map((al) => (
            <Badge key={al.id} variant="outline" className="border-rose-300 text-rose-700 bg-white dark:bg-slate-900">
              {al.allergen} ({formatStatusText(al.severity)}) — {al.reaction}
            </Badge>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 space-y-4">
          <h6 className="font-semibold text-sm pb-2 border-b">Latest Vitals & Clinical Summary</h6>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm">
              <span className="block text-[11px] text-muted-foreground">Age & Gender</span>
              <span className="font-semibold">{age} Yrs, {formatMachineLabel(patient.gender)}</span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm">
              <span className="block text-[11px] text-muted-foreground">Blood Group</span>
              <span className="font-semibold text-rose-600 flex items-center gap-1"><Droplet className="w-3.5 h-3.5" /> {patient.bloodGroup || "Unknown"}</span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm">
              <span className="block text-[11px] text-muted-foreground">Heart Rate / BP</span>
              <span className="font-semibold text-emerald-600 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" />
                {latestVitals?.pulseRate ? `${latestVitals.pulseRate} bpm` : "—"} / {latestVitals?.bpSystolic ? `${latestVitals.bpSystolic}/${latestVitals.bpDiastolic}` : "—"}
              </span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm">
              <span className="block text-[11px] text-muted-foreground">Email</span>
              <span className="font-medium truncate block">{patient.email || "—"}</span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm">
              <span className="block text-[11px] text-muted-foreground">Total Encounters</span>
              <span className="font-semibold">{ehr?.encountersCount ?? encounters.length}</span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm">
              <span className="block text-[11px] text-muted-foreground">Outstanding Balance</span>
              <span className="font-semibold text-primary">${(ehr?.billingSummary?.outstandingBalance ?? 0).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 space-y-3">
          <h6 className="font-semibold text-sm pb-2 border-b">Clinical Encounters</h6>
          {encounters.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">No clinical encounters recorded yet.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {encounters.map((enc) => (
                <div key={enc.id} className="p-2.5 border rounded-sm flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{enc.encounterNumber} — {enc.chiefComplaint}</div>
                    <div className="text-[11px] text-muted-foreground">{new Date(enc.startTime).toLocaleDateString()} · {formatStatusText(enc.status)}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs shrink-0"
                    onClick={() => {
                      setSelectedEncounter(enc);
                      setWorkspaceOpen(true);
                    }}
                  >
                    {enc.status === "IN_PROGRESS" ? "Chart" : "View"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <EncounterWorkspace
        open={workspaceOpen}
        onOpenChange={setWorkspaceOpen}
        patientId={patient.id}
        patientName={fullName}
        initialEncounter={selectedEncounter}
      />
      <BreakGlassModal open={breakGlassOpen} onOpenChange={setBreakGlassOpen} patientId={patient.id} onActivated={() => void refetch()} />
    </div>
  );
}
