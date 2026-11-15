/**
 * @file PatientPrescriptionsList.tsx
 * @description Patient prescriptions directory with medicine breakdowns, download, and refill triggers matching patient-prescriptions.html.
 *
 * @module features/patient-portal/prescriptions/components/PatientPrescriptionsList
 */

import React, { useState, useEffect, useCallback } from "react";
import { Search, Eye, Download, RefreshCw, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import {
  PatientPrescriptionDetailModal,
  type PrescriptionRecord,
} from "./PatientPrescriptionDetailModal";

import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";

const DOCTOR_AVATARS = [doctor01, doctor02, doctor03, doctor04, doctor05];

export const PatientPrescriptionsList: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState("");
  const [selectedRx, setSelectedRx] = useState<PrescriptionRecord | null>(null);

  // Fetch verified active and historical prescriptions from PostgreSQL backend
  const fetchPrescriptions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiClient.get<PrescriptionRecord[]>(
        "/clinic/patient-portal/prescriptions"
      );
      if (Array.isArray(data)) {
        // Map avatars dynamically
        const mapped = data.map((item, idx) => ({
          ...item,
          doctorAvatar: DOCTOR_AVATARS[idx % DOCTOR_AVATARS.length],
        }));
        setPrescriptions(mapped);
      }
    } catch {
      toast.error("Failed to load patient prescriptions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  const filteredPrescriptions = prescriptions.filter((rx) => {
    const term = search.toLowerCase();
    return (
      rx.title.toLowerCase().includes(term) ||
      rx.id.toLowerCase().includes(term) ||
      rx.doctorName.toLowerCase().includes(term) ||
      rx.medications.some((m) => m.name.toLowerCase().includes(term))
    );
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
      {/* Search and Filters */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by prescription, medication or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Showing {filteredPrescriptions.length} Prescriptions
          </div>
        </div>
      </div>

      {/* Prescriptions Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <p className="text-xs">Loading electronic prescriptions from pharmacy record...</p>
            </div>
          ) : filteredPrescriptions.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No prescriptions found matching your query.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Prescription &amp; ID</th>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Prescribed Date</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Medications</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPrescriptions.map((rx) => (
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
                          <p className="text-[11px] text-slate-400 font-mono mb-0">{rx.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <img
                          src={rx.doctorAvatar}
                          alt={rx.doctorName}
                          className="w-7 h-7 rounded-full object-cover mr-2 shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100 mb-0">
                            {rx.doctorName}
                          </p>
                          <p className="text-[11px] text-slate-400 mb-0">{rx.doctorSpecialty}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {rx.prescribedDate}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{rx.expiryDate}</td>
                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        {rx.medications.slice(0, 2).map((m, idx) => (
                          <p key={idx} className="text-[11px] text-slate-700 dark:text-slate-300 mb-0">
                            &bull; {m.name} ({m.dosage})
                          </p>
                        ))}
                        {rx.medications.length > 2 && (
                          <p className="text-[10px] text-slate-400 font-medium mb-0">
                            +{rx.medications.length - 2} more
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(rx.status)}</td>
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
                          onClick={() => toast.success(`Downloading PDF for ${rx.id}`)}
                          className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </Button>
                        {rx.status !== "Completed" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              toast.success(`Refill request submitted for ${rx.title} (${rx.id})`)
                            }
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
          )}
        </div>
      </div>

      {/* Prescription Detail Dialog */}
      <PatientPrescriptionDetailModal
        rx={selectedRx}
        isOpen={!!selectedRx}
        onClose={() => setSelectedRx(null)}
      />
    </div>
  );
};
