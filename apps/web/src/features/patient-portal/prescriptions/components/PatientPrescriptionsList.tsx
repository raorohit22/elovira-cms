/**
 * @file PatientPrescriptionsList.tsx
 * @description Patient prescriptions list with medicine breakdowns, download, and refill triggers matching patient-prescriptions.html.
 *
 * @module features/patient-portal/prescriptions/components/PatientPrescriptionsList
 */

import React, { useState } from "react";
import { Search, Eye, Download, RefreshCw, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";

interface PrescriptionRecord {
  id: string;
  title: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  prescribedDate: string;
  expiryDate: string;
  status: "Active" | "Refill Due" | "Completed";
  medications: { name: string; dosage: string; frequency: string }[];
}

const PRESCRIPTIONS_DATA: PrescriptionRecord[] = [
  {
    id: "RX-9821",
    title: "Cardiology Prescription",
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    prescribedDate: "20 Apr 2025",
    expiryDate: "20 Oct 2025",
    status: "Active",
    medications: [
      { name: "Amlodipine", dosage: "5mg", frequency: "Once daily morning" },
      { name: "Atorvastatin", dosage: "20mg", frequency: "Once nightly" },
      { name: "Aspirin", dosage: "81mg", frequency: "Once daily with food" },
    ],
  },
  {
    id: "RX-9410",
    title: "Dentist Prescription",
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Orthopedic Surgeon",
    doctorAvatar: doctor02,
    prescribedDate: "25 Mar 2025",
    expiryDate: "25 Apr 2025",
    status: "Refill Due",
    medications: [
      { name: "Amoxicillin", dosage: "500mg", frequency: "3 times daily for 7 days" },
      { name: "Ibuprofen", dosage: "400mg", frequency: "Every 6 hours as needed for pain" },
    ],
  },
  {
    id: "RX-8842",
    title: "Pediatrics & Allergy",
    doctorName: "Dr. Emily Carter",
    doctorSpecialty: "Pediatrician",
    doctorAvatar: doctor03,
    prescribedDate: "16 Mar 2025",
    expiryDate: "16 Sep 2025",
    status: "Active",
    medications: [
      { name: "Cetirizine", dosage: "10mg", frequency: "Once daily evening" },
      { name: "Fluticasone Spray", dosage: "50mcg", frequency: "2 sprays each nostril daily" },
    ],
  },
  {
    id: "RX-7751",
    title: "Gynecology Care",
    doctorName: "Dr. David Lee",
    doctorSpecialty: "Gynecologist",
    doctorAvatar: doctor04,
    prescribedDate: "12 Feb 2025",
    expiryDate: "12 Aug 2025",
    status: "Completed",
    medications: [
      { name: "Prenatal Multivitamin", dosage: "1 cap", frequency: "Once daily" },
      { name: "Ferrous Sulfate", dosage: "325mg", frequency: "Once daily" },
    ],
  },
  {
    id: "RX-6630",
    title: "Cardiology Maintenance",
    doctorName: "Dr. Anna Kim",
    doctorSpecialty: "Psychiatrist",
    doctorAvatar: doctor05,
    prescribedDate: "04 Jan 2025",
    expiryDate: "04 Jul 2025",
    status: "Completed",
    medications: [
      { name: "Sertraline", dosage: "50mg", frequency: "Once daily morning" },
    ],
  },
];

export const PatientPrescriptionsList: React.FC = () => {
  const [prescriptions] = useState<PrescriptionRecord[]>(PRESCRIPTIONS_DATA);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [selectedRx, setSelectedRx] = useState<PrescriptionRecord | null>(null);

  const filtered = prescriptions.filter((rx) => {
    const matchesSearch =
      rx.title.toLowerCase().includes(search.toLowerCase()) ||
      rx.id.toLowerCase().includes(search.toLowerCase()) ||
      rx.doctorName.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (activeTab === "Active") return rx.status === "Active";
    if (activeTab === "Refill Due") return rx.status === "Refill Due";
    if (activeTab === "Completed") return rx.status === "Completed";
    return true;
  });

  const getStatusBadge = (status: PrescriptionRecord["status"]) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Active
          </span>
        );
      case "Refill Due":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Refill Due
          </span>
        );
      case "Completed":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            Completed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Tabs */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            {["All", "Active", "Refill Due", "Completed"].map((tab) => (
              <Button
                key={tab}
                variant={activeTab === tab ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab)}
                className={`h-8 text-xs rounded-xs font-semibold ${
                  activeTab === tab
                    ? "bg-primary text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {tab}
              </Button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search prescription or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>
        </div>
      </div>

      {/* Prescriptions Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Prescription Title</th>
                <th className="py-3 px-4">Doctor</th>
                <th className="py-3 px-4">Prescribed Date</th>
                <th className="py-3 px-4">Expires</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((rx) => (
                <tr key={rx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mr-2.5">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                          {rx.title}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono mb-0">
                          {rx.id} &bull; {rx.medications.length} items
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <img
                        src={rx.doctorAvatar}
                        alt={rx.doctorName}
                        className="w-7 h-7 rounded-full object-cover shrink-0 mr-2 border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200 mb-0">
                          {rx.doctorName}
                        </p>
                        <p className="text-[11px] text-slate-400 mb-0">
                          {rx.doctorSpecialty}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {rx.prescribedDate}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {rx.expiryDate}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(rx.status)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setSelectedRx(rx)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toast.success(`Downloading ${rx.title} PDF`)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      {rx.status === "Refill Due" && (
                        <Button
                          size="sm"
                          onClick={() => toast.success(`Refill request submitted for ${rx.id}`)}
                          className="h-7 px-2 text-[11px] rounded-xs bg-amber-600 hover:bg-amber-700 text-white font-medium ml-1"
                        >
                          <RefreshCw className="w-3 h-3 mr-1" /> Refill
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prescription Detail Dialog */}
      <Dialog open={!!selectedRx} onOpenChange={() => setSelectedRx(null)}>
        <DialogContent className="max-w-lg rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
              <span>{selectedRx?.title}</span>
              <span className="text-xs font-mono font-normal text-slate-400">
                {selectedRx?.id}
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="py-2 text-xs space-y-4">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-[11px] text-slate-400 block">Doctor</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {selectedRx?.doctorName}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {selectedRx?.doctorSpecialty}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Validity</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {selectedRx?.prescribedDate} &rarr; {selectedRx?.expiryDate}
                </span>
              </div>
            </div>

            <div>
              <h6 className="font-bold text-slate-900 dark:text-slate-100 mb-2">
                Medications &amp; Dosage Instructions:
              </h6>
              <div className="space-y-2">
                {selectedRx?.medications.map((med, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                        {med.name}{" "}
                        <span className="font-normal text-slate-500">
                          ({med.dosage})
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 mb-0">
                        {med.frequency}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedRx(null)}
              className="h-8 text-xs rounded-xs"
            >
              Close
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (selectedRx) toast.success(`Downloading ${selectedRx.title} PDF`);
                setSelectedRx(null);
              }}
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
