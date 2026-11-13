/**
 * @file DoctorPrescriptionsList.tsx
 * @description Doctor Portal Prescriptions management table matching doctors-prescriptions.html.
 *
 * Implements:
 * - Search bar across prescription ID and patient details.
 * - Table rendering prescription items, dosage details, and clinical notes.
 * - View & Print preview dialog modal.
 *
 * @module features/doctor-portal/prescriptions/components/DoctorPrescriptionsList
 */

import React, { useState, useMemo } from "react";
import {
  Search,
  Printer,
  Eye,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";

interface PrescriptionRecord {
  id: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  date: string;
  medicines: string;
  instructions: string;
}

const INITIAL_PRESCRIPTIONS: PrescriptionRecord[] = [
  {
    id: "#PRE0145",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    patientAvatar: user01,
    date: "28 Apr 2025",
    medicines: "Atorvastatin 20mg, Aspirin 75mg",
    instructions: "1 Tab Daily after dinner • 30 Days",
  },
  {
    id: "#PRE0146",
    patientName: "Susan Babin",
    patientPhone: "+1 65658 95654",
    patientAvatar: user02,
    date: "27 Apr 2025",
    medicines: "Lisinopril 10mg",
    instructions: "1 Tab Morning before food • 15 Days",
  },
  {
    id: "#PRE0147",
    patientName: "Carol Lam",
    patientPhone: "+1 55654 56647",
    patientAvatar: user03,
    date: "26 Apr 2025",
    medicines: "Metoprolol 50mg, Rosuvastatin 10mg",
    instructions: "Twice daily after meal • 1 Month",
  },
  {
    id: "#PRE0148",
    patientName: "James Carter",
    patientPhone: "+1 47851 26345",
    patientAvatar: user04,
    date: "25 Apr 2025",
    medicines: "Amoxicillin 500mg, Paracetamol 650mg",
    instructions: "Three times daily • 5 Days",
  },
  {
    id: "#PRE0149",
    patientName: "John Elsass",
    patientPhone: "+1 65668 54558",
    patientAvatar: user05,
    date: "24 Apr 2025",
    medicines: "Clopidogrel 75mg",
    instructions: "1 Tab Daily at bedtime • 60 Days",
  },
];

export const DoctorPrescriptionsList: React.FC = () => {
  const [prescriptions, setPrescriptions] =
    useState<PrescriptionRecord[]>(INITIAL_PRESCRIPTIONS);
  const [search, setSearch] = useState("");
  const [viewItem, setViewItem] = useState<PrescriptionRecord | null>(null);

  const filtered = useMemo(() => {
    return prescriptions.filter(
      (p) =>
        p.patientName.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.medicines.toLowerCase().includes(search.toLowerCase())
    );
  }, [prescriptions, search]);

  const handleDelete = (id: string) => {
    setPrescriptions((prev) => prev.filter((p) => p.id !== id));
    toast.success("Prescription record removed");
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder="Search by ID, patient, or medicine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-8 text-xs rounded-xs"
        />
      </div>

      {/* Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold">
                <th className="py-2.5 px-4">Prescription ID</th>
                <th className="py-2.5 px-4">Patient</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Medicines Prescribed</th>
                <th className="py-2.5 px-4">Instructions</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-primary whitespace-nowrap">
                    {item.id}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.patientAvatar}
                        alt={item.patientName}
                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                          {item.patientName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                          {item.patientPhone}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.date}
                  </td>

                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {item.medicines}
                  </td>

                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                    {item.instructions}
                  </td>

                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                        onClick={() => setViewItem(item)}
                        title="View Prescription"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                        onClick={() =>
                          toast.success(`Printing prescription ${item.id}...`)
                        }
                        title="Print Prescription"
                      >
                        <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        onClick={() => handleDelete(item.id)}
                        title="Delete Prescription"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Prescription Modal */}
      {viewItem && (
        <Dialog open={!!viewItem} onOpenChange={() => setViewItem(null)}>
          <DialogContent className="max-w-md rounded-xs p-6">
            <DialogHeader className="border-b pb-3 mb-3">
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Prescription Details
                  </DialogTitle>
                  <p className="text-xs text-primary font-semibold mb-0">
                    {viewItem.id}
                  </p>
                </div>
                <span className="text-xs text-slate-500">{viewItem.date}</span>
              </div>
            </DialogHeader>

            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border">
                <img
                  src={viewItem.patientAvatar}
                  alt={viewItem.patientName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100 mb-0.5">
                    {viewItem.patientName}
                  </p>
                  <p className="text-slate-500 mb-0">{viewItem.patientPhone}</p>
                </div>
              </div>

              <div>
                <h6 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Prescribed Drugs:
                </h6>
                <p className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium">
                  {viewItem.medicines}
                </p>
              </div>

              <div>
                <h6 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dosage & Instructions:
                </h6>
                <p className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {viewItem.instructions}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewItem(null)}
                  className="h-8 text-xs rounded-xs"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    toast.success("Sending to printer...");
                    setViewItem(null);
                  }}
                  className="h-8 text-xs rounded-xs bg-primary text-white"
                >
                  <Printer className="w-3.5 h-3.5 mr-1" />
                  Print Prescription
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
