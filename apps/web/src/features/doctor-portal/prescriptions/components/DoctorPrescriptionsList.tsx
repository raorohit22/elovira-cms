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
import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import {
  useDoctorPrescriptions,
  type DoctorPrescriptionRecord,
} from "@/lib/hooks/use-doctor-portal";
import { PrescriptionPreviewDialog } from "./PrescriptionPreviewDialog";
import { buildDoctorPrescriptionRenderRequest } from "../utils/prescription-render";
import user01 from "@/assets/img/users/user-01.jpg";

export const DoctorPrescriptionsList: React.FC = () => {
  const [search, setSearch] = useUrlSearchFilter("q");
  const [viewItem, setViewItem] = useState<DoctorPrescriptionRecord | null>(null);
  const [printItem, setPrintItem] = useState<DoctorPrescriptionRecord | null>(null);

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
        <Table className="text-xs">
          <TableHeader>
            <TableRow className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50/75">
              <TableHead className="py-2.5 px-4 h-auto">Prescription ID</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Patient</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Date</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Medicines Prescribed</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Dosage / Instructions</TableHead>
              <TableHead className="py-2.5 px-4 h-auto text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                  Loading prescriptions from database...
                </TableCell>
              </TableRow>
            ) : prescriptions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                  No prescription records found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              prescriptions.map((item) => (
                <TableRow
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <TableCell className="py-3 px-4 font-bold text-primary whitespace-nowrap">
                    {item.id}
                  </TableCell>

                  <TableCell className="py-3 px-4">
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
                  </TableCell>

                  <TableCell className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.date}
                  </TableCell>

                  <TableCell className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                    {item.medicines}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                    {item.instructions}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right whitespace-nowrap">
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
                        onClick={() => setPrintItem(item)}
                        title="Print Preview"
                      >
                        <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* View Prescription Modal */}
      <PrescriptionPreviewDialog
        item={viewItem}
        onClose={() => setViewItem(null)}
      />

      {printItem && (
        <PrintPreviewDialog
          key={`rx-list-preview-${printItem.id}`}
          isOpen={Boolean(printItem)}
          onClose={() => setPrintItem(null)}
          title={`Prescription — ${printItem.id}`}
          renderRequest={buildDoctorPrescriptionRenderRequest(printItem)}
        />
      )}
    </div>
  );
};
