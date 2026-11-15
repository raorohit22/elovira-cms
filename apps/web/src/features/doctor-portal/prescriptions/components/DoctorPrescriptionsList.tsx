/**
 * @file DoctorPrescriptionsList.tsx
 * @description Doctor Portal Prescriptions management table wired to live PostgreSQL data via useDoctorPrescriptions.
 *
 * Implements:
 * - Search bar across prescription ID and patient details.
 * - Table rendering prescription items, dosage details, and clinical notes.
 * - View & Print preview dialog modal.
 *
 * @module features/doctor-portal/prescriptions/components/DoctorPrescriptionsList
 */

import React, { useState } from "react";
import { Search, Printer, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  useDoctorPrescriptions,
  type DoctorPrescriptionRecord,
} from "@/lib/hooks/use-doctor-portal";
import { PrescriptionPreviewDialog } from "./PrescriptionPreviewDialog";
import user01 from "@/assets/img/users/user-01.jpg";

export const DoctorPrescriptionsList: React.FC = () => {
  const [search, setSearch] = useState("");
  const [viewItem, setViewItem] = useState<DoctorPrescriptionRecord | null>(null);

  const { data: prescriptions = [], isLoading } = useDoctorPrescriptions(undefined, search || undefined);

  return (
    <div className="space-y-4">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search prescriptions by patient or medicine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-8 text-xs rounded-xs"
          />
        </div>
      </div>

      {/* Prescriptions Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold">
                <th className="py-2.5 px-4">Prescription ID</th>
                <th className="py-2.5 px-4">Patient</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Medicines Prescribed</th>
                <th className="py-2.5 px-4">Dosage / Instructions</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Loading prescriptions from database...
                  </td>
                </tr>
              ) : prescriptions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No prescription records found matching your search.
                  </td>
                </tr>
              ) : (
                prescriptions.map((item) => (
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
                          src={item.patientAvatar || user01}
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

                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                      {item.medicines}
                    </td>

                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {item.instructions}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                          onClick={() => setViewItem(item)}
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                          onClick={() => toast.success(`Printing prescription ${item.id}...`)}
                          title="Print"
                        >
                          <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Prescription Modal */}
      <PrescriptionPreviewDialog
        item={viewItem}
        onClose={() => setViewItem(null)}
      />
    </div>
  );
};
