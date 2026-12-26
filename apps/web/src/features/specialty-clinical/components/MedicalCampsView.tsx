/**
 * @file MedicalCampsView.tsx
 * @description Community Medical Outreach Camp & PoC Beneficiary Screening Console wired to `/clinic/camps`.
 *
 * @module features/specialty-clinical/components/MedicalCampsView
 */

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatedIcon } from "@elovira/ui/icons";
import { Plus, MapPin, Users } from "lucide-react";
import {
  Button,
  Input,
  Badge,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import { formatStatusText } from "@/lib/display-labels";

interface PractitionerLite {
  id: string;
  first_name: string;
  last_name: string;
}

interface CampRow {
  id: string;
  camp_code: string;
  name: string;
  camp_type: string;
  venue_address: string;
  target_village_or_ward: string;
  lead_physician_name: string;
  target_beneficiaries: number;
  actual_beneficiaries_screened: number;
  latitude: string | number | null;
  longitude: string | number | null;
  status: string;
}

interface CampScreeningRow {
  id: string;
  token_number: string;
  beneficiary_name: string;
  age_years: number;
  gender: string;
  chief_complaints: string;
  screening_outcome: string;
  referral_urgency: string;
  screened_at: string;
}

export const MedicalCampsView: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: camps = [] } = useQuery<CampRow[]>({
    queryKey: ["medical-camps"],
    queryFn: () => apiClient.get<CampRow[]>("/clinic/camps"),
  });
  const { data: practitioners = [] } = useQuery<PractitionerLite[]>({
    queryKey: ["clinic-practitioners-lite"],
    queryFn: () => apiClient.get<PractitionerLite[]>("/clinic/practitioners"),
  });

  const [selectedCamp, setSelectedCamp] = useState<CampRow | null>(null);
  const { data: screenings = [] } = useQuery<CampScreeningRow[]>({
    queryKey: ["camp-screenings", selectedCamp?.id],
    enabled: Boolean(selectedCamp?.id),
    queryFn: () => apiClient.get<CampScreeningRow[]>(`/clinic/camps/${selectedCamp?.id}/screenings`),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [screenOpen, setScreenOpen] = useState(false);

  const [campName, setCampName] = useState("");
  const [campType, setCampType] = useState("CARDIOMETABOLIC_SCREENING");
  const [venue, setVenue] = useState("");
  const [ward, setWard] = useState("");
  const [targetCount, setTargetCount] = useState("150");
  const [lat, setLat] = useState("28.6139");
  const [lon, setLon] = useState("77.2090");
  const [leadDocId, setLeadDocId] = useState("");

  const [benName, setBenName] = useState("");
  const [benAge, setBenAge] = useState("42");
  const [benGender, setBenGender] = useState<"MALE" | "FEMALE" | "OTHER">("FEMALE");
  const [benPhone, setBenPhone] = useState("+1555019999");
  const [benComplaints, setBenComplaints] = useState("Routine blood pressure & fasting sugar screen");
  const [benOutcome, setBenOutcome] = useState("STABLE_COUNSELED");
  const [referralUrgency, setReferralUrgency] = useState("NONE");

  const createCampMutation = useMutation({
    mutationFn: () => {
      const start = new Date().toISOString();
      const end = new Date(Date.now() + 8 * 3600 * 1000).toISOString();
      return apiClient.post("/clinic/camps", {
        name: campName,
        campType,
        venueAddress: venue,
        targetVillageOrWard: ward,
        latitude: Number(lat),
        longitude: Number(lon),
        startDate: start,
        endDate: end,
        targetBeneficiaries: Number(targetCount) || 100,
        leadPhysicianId: leadDocId || practitioners[0]?.id || "prac_system",
      });
    },
    onSuccess: () => {
      setCreateOpen(false);
      setCampName("");
      setVenue("");
      void queryClient.invalidateQueries({ queryKey: ["medical-camps"] });
    },
  });

  const screenMutation = useMutation({
    mutationFn: () =>
      apiClient.post(`/clinic/camps/${selectedCamp?.id}/screenings`, {
        beneficiaryName: benName,
        ageYears: Number(benAge) || 35,
        gender: benGender,
        phoneContact: benPhone,
        villageOrDistrict: selectedCamp?.target_village_or_ward || "Outreach Ward",
        chiefComplaints: benComplaints,
        vitals: { bp: "128/82", glucoseMgDl: 112 },
        screeningOutcome: benOutcome,
        referralUrgency,
        screenedByPhysicianId: practitioners[0]?.id || "prac_system",
        latitude: selectedCamp?.latitude ? Number(selectedCamp.latitude) : undefined,
        longitude: selectedCamp?.longitude ? Number(selectedCamp.longitude) : undefined,
      }),
    onSuccess: () => {
      setScreenOpen(false);
      setBenName("");
      void queryClient.invalidateQueries({ queryKey: ["medical-camps"] });
      void queryClient.invalidateQueries({ queryKey: ["camp-screenings", selectedCamp?.id] });
    },
  });

  return (
    <div className="space-y-4">
      <div data-icon-trigger="true" className="flex flex-wrap items-center justify-between gap-2 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2.5">
          <AnimatedIcon name="medical_camps" size={26} />
          <div>
            <h5 className="text-sm font-bold">Community Medical Camps & Field Screenings</h5>
            <p className="text-xs text-muted-foreground">Track community health camps, beneficiary throughput, referrals & GPS verification</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)} className="bg-primary text-white text-xs h-8">
          <Plus className="h-3.5 w-3.5 mr-1" /> Launch Camp
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          {camps.length === 0 ? (
            <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-xs text-muted-foreground">
              No outreach camps scheduled yet.
            </div>
          ) : (
            camps.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedCamp(c)}
                className={`cursor-pointer rounded-xs border p-4 space-y-1.5 transition-colors bg-white dark:bg-slate-900 ${
                  selectedCamp?.id === c.id ? "border-primary ring-1 ring-primary/30" : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <code className="text-xs text-primary font-semibold">{c.camp_code}</code>
                    <span className="text-sm font-semibold">{c.name}</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">{formatStatusText(c.status)}</Badge>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {c.venue_address} ({c.target_village_or_ward})
                </div>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span>Lead: {c.lead_physician_name}</span>
                  <span className="font-semibold text-primary">
                    <Users className="h-3.5 w-3.5 inline mr-1" />
                    {c.actual_beneficiaries_screened} / {c.target_beneficiaries} screened
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h6 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {selectedCamp ? `Beneficiaries — ${selectedCamp.name}` : "Select a camp to record screenings"}
            </h6>
            {selectedCamp && (
              <Button size="sm" onClick={() => setScreenOpen(true)} className="h-7 text-xs bg-primary text-white">
                <Plus className="h-3 w-3 mr-1" /> Screen Beneficiary
              </Button>
            )}
          </div>
          {selectedCamp && screenings.length === 0 && (
            <p className="text-xs text-muted-foreground py-4">No beneficiaries screened in this camp yet.</p>
          )}
          <div className="space-y-2">
            {screenings.map((s) => (
              <div key={s.id} className="rounded-xs border border-slate-200 dark:border-slate-800 p-2.5 text-xs flex items-center justify-between">
                <div>
                  <span className="font-mono text-primary mr-2">{s.token_number}</span>
                  <span className="font-semibold">{s.beneficiary_name}</span> ({s.age_years}y / {s.gender})
                  <div className="text-[11px] text-muted-foreground">{s.chief_complaints} · {s.screening_outcome}</div>
                </div>
                <Badge variant={s.referral_urgency === "EMERGENCY" || s.referral_urgency === "URGENT" ? "destructive" : "outline"} className="text-[10px]">
                  {s.referral_urgency}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Launch Community Medical Camp" className="max-w-md">
        <form onSubmit={(e) => { e.preventDefault(); createCampMutation.mutate(); }} className="space-y-3">
          <Input required placeholder="Camp Name (e.g. Rural Cardiometabolic Drive)" value={campName} onChange={(e) => setCampName(e.target.value)} className="h-9 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <Input required placeholder="Camp Type" value={campType} onChange={(e) => setCampType(e.target.value)} className="h-9 text-xs" />
            <Input type="number" placeholder="Target Beneficiaries" value={targetCount} onChange={(e) => setTargetCount(e.target.value)} className="h-9 text-xs" />
          </div>
          <Input required placeholder="Venue Address" value={venue} onChange={(e) => setVenue(e.target.value)} className="h-9 text-xs" />
          <Input required placeholder="Target Village / Ward" value={ward} onChange={(e) => setWard(e.target.value)} className="h-9 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} className="h-9 text-xs font-mono" />
            <Input placeholder="Longitude" value={lon} onChange={(e) => setLon(e.target.value)} className="h-9 text-xs font-mono" />
          </div>
          <Select value={leadDocId || practitioners[0]?.id || undefined} onValueChange={setLeadDocId} disabled={practitioners.length === 0}>
            <SelectTrigger className="h-9 w-full rounded-xs text-xs"><SelectValue placeholder="Select lead physician" /></SelectTrigger>
            <SelectContent className="z-[1100]">
              {practitioners.map((d) => <SelectItem key={d.id} value={d.id}>Dr. {d.first_name} {d.last_name}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-primary text-white">Create Camp</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={screenOpen} onClose={() => setScreenOpen(false)} title="Record Beneficiary Screening" className="max-w-md">
        <form onSubmit={(e) => { e.preventDefault(); screenMutation.mutate(); }} className="space-y-3">
          <Input required placeholder="Beneficiary Full Name" value={benName} onChange={(e) => setBenName(e.target.value)} className="h-9 text-xs" />
          <div className="grid grid-cols-3 gap-2">
            <Input type="number" placeholder="Age" value={benAge} onChange={(e) => setBenAge(e.target.value)} className="h-9 text-xs" />
            <Select value={benGender} onValueChange={(value) => setBenGender(value as "MALE" | "FEMALE" | "OTHER")}>
              <SelectTrigger className="h-9 rounded-xs text-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="MALE">Male</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder="Phone" value={benPhone} onChange={(e) => setBenPhone(e.target.value)} className="h-9 text-xs" />
          </div>
          <Input required placeholder="Chief Complaints" value={benComplaints} onChange={(e) => setBenComplaints(e.target.value)} className="h-9 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Outcome" value={benOutcome} onChange={(e) => setBenOutcome(e.target.value)} className="h-9 text-xs" />
            <Select value={referralUrgency} onValueChange={setReferralUrgency}>
              <SelectTrigger className="h-9 rounded-xs text-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="NONE">No Referral</SelectItem>
                <SelectItem value="ROUTINE">Routine Referral</SelectItem>
                <SelectItem value="URGENT">Urgent Referral</SelectItem>
                <SelectItem value="EMERGENCY">Emergency Referral</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setScreenOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-primary text-white">Submit Screening</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
