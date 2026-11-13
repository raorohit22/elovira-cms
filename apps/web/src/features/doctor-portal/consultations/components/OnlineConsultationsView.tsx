/**
 * @file OnlineConsultationsView.tsx
 * @description Telehealth active consultation workstation matching online-consultations.html.
 *
 * Implements:
 * - Patient Basic Information card with identification, demographic metrics, and clinical reason.
 * - Interactive Vitals logging card (Temperature, Pulse, Blood Pressure, Respiration).
 * - Prescription drafting card with add medicine action.
 * - Video Consultation interactive calling room with camera/mic controls.
 *
 * @module features/doctor-portal/consultations/components/OnlineConsultationsView
 */

import React, { useState } from "react";
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  MessageSquare,
  Plus,
  Trash2,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

import user04 from "@/assets/img/users/user-04.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";

interface MedicineItem {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export const OnlineConsultationsView: React.FC = () => {
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [callActive, setCallActive] = useState(true);

  // Vitals State
  const [temp, setTemp] = useState("98.6 °F");
  const [pulse, setPulse] = useState("72 bpm");
  const [bp, setBp] = useState("120/80 mmHg");
  const [respiration, setRespiration] = useState("16 bpm");

  // Prescriptions State
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    {
      id: "med-1",
      name: "Amoxicillin 500mg",
      dosage: "1 Capsule",
      frequency: "Twice daily after food",
      duration: "5 Days",
    },
    {
      id: "med-2",
      name: "Paracetamol 650mg",
      dosage: "1 Tablet",
      frequency: "As needed for pain",
      duration: "3 Days",
    },
  ]);
  const [newMedName, setNewMedName] = useState("");
  const [newMedDosage, setNewMedDosage] = useState("");

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim()) return;
    setMedicines((prev) => [
      ...prev,
      {
        id: `med-${Date.now()}`,
        name: newMedName,
        dosage: newMedDosage || "1 Tablet",
        frequency: "Once daily",
        duration: "7 Days",
      },
    ]);
    setNewMedName("");
    setNewMedDosage("");
    toast.success("Medicine added to prescription");
  };

  const handleRemoveMed = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const handleEndCall = () => {
    setCallActive(false);
    toast.info("Consultation session ended");
  };

  return (
    <div className="space-y-4">
      {/* Patient Information Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          Basic Information
        </h5>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Patient Profile */}
          <div className="lg:col-span-5 flex items-center gap-3">
            <img
              src={user04}
              alt="James Carter"
              className="w-16 h-16 rounded-xs object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <span className="inline-block text-[11px] font-semibold text-info px-2 py-0.5 rounded-sm border border-info/30 mb-1">
                #AP02254
              </span>
              <h5 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-0.5 truncate">
                James Carter
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Reason:
                </span>{" "}
                Pain near left chest, Pelvic salinity
              </p>
            </div>
          </div>

          {/* Demographics Details Grid */}
          <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xs border border-slate-200/80 dark:border-slate-800">
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                  Age
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  28 Years
                </p>
                <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                  Department
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Cardiology
                </p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                  Date
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  25 Jan 2025, 07:00
                </p>
                <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                  Gender
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Male
                </p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                  Blood Group
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  O+ve
                </p>
                <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                  Consultation
                </p>
                <p className="font-semibold text-info">Online</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Telehealth Video Room (7/12) + Vitals & Prescription (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Telehealth Video Room */}
        <div className="lg:col-span-7 flex flex-col border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-900 shadow-xs overflow-hidden">
          {/* Main Video Stream Container */}
          <div className="relative flex-1 min-h-[340px] flex items-center justify-center bg-slate-950">
            {callActive ? (
              <>
                <img
                  src={user04}
                  alt="Patient Video Feed"
                  className="w-full h-full object-cover opacity-90"
                />

                {/* Patient Floating Tag */}
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  James Carter (Patient)
                </div>

                {/* Doctor PiP (Picture in Picture) */}
                <div className="absolute top-3 right-3 w-28 h-20 rounded-xs overflow-hidden border-2 border-white/80 shadow-md">
                  <img
                    src={doctor01}
                    alt="Dr. Michael Smith"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-1 left-1 bg-black/70 text-[10px] text-white px-1.5 rounded-2xs">
                    You
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center text-slate-400 p-8">
                <VideoOff className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-semibold mb-3">Call Ended</p>
                <Button
                  size="sm"
                  onClick={() => setCallActive(true)}
                  className="rounded-xs bg-primary text-white text-xs"
                >
                  Reconnect Consultation
                </Button>
              </div>
            )}
          </div>

          {/* Video Control Bar */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMicOn(!micOn)}
              className={`rounded-full h-9 w-9 border-slate-700 ${
                micOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white border-rose-600"
              }`}
              title={micOn ? "Mute Microphone" : "Unmute Microphone"}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setVideoOn(!videoOn)}
              className={`rounded-full h-9 w-9 border-slate-700 ${
                videoOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white border-rose-600"
              }`}
              title={videoOn ? "Turn Camera Off" : "Turn Camera On"}
            >
              {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => toast.info("Screen sharing initiated")}
              className="rounded-full h-9 w-9 bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
              title="Share Screen"
            >
              <Share2 className="w-4 h-4" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => toast.info("Opening chat panel...")}
              className="rounded-full h-9 w-9 bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
              title="Open Chat"
            >
              <MessageSquare className="w-4 h-4" />
            </Button>

            <Button
              size="icon"
              onClick={handleEndCall}
              className="rounded-full h-9 w-9 bg-rose-600 hover:bg-rose-700 text-white"
              title="End Consultation"
            >
              <PhoneOff className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Right Column: Vitals & Prescription */}
        <div className="lg:col-span-5 space-y-4">
          {/* Vitals Form */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
            <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
              Patient Vitals
            </h6>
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
              Prescription & Orders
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
                    className="h-6 w-6 text-slate-400 hover:text-danger"
                    onClick={() => handleRemoveMed(m.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleAddMedicine} className="flex gap-2">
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
      </div>
    </div>
  );
};
