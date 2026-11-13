/**
 * @file PatientAppointmentsList.tsx
 * @description Patient Appointments roster with status filter tabs, search, export, and booking triggers matching patient-appointments.html.
 *
 * @module features/patient-portal/appointments/components/PatientAppointmentsList
 */

import React, { useState } from "react";
import {
  Search,
  CalendarPlus,
  MoreVertical,
  Edit,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";
import doctor09 from "@/assets/img/doctors/doctor-09.jpg";

interface AppointmentItem {
  id: string;
  doctorName: string;
  specialty: string;
  doctorAvatar: string;
  dateTime: string;
  fee: number;
  mode: "Online" | "In-Person";
  status: "Checked Out" | "Checked in" | "Cancelled" | "Schedule";
}

const INITIAL_DATA: AppointmentItem[] = [
  {
    id: "APT001",
    doctorName: "Dr. Mick Thompson",
    specialty: "Cardiologist",
    doctorAvatar: doctor01,
    dateTime: "27 May 2025 - 09:30 AM",
    fee: 400,
    mode: "Online",
    status: "Checked Out",
  },
  {
    id: "APT002",
    doctorName: "Dr. Sarah Johnson",
    specialty: "Orthopedic Surgeon",
    doctorAvatar: doctor09,
    dateTime: "26 May 2025 - 10:15 AM",
    fee: 370,
    mode: "Online",
    status: "Checked in",
  },
  {
    id: "APT003",
    doctorName: "Dr. Emily Carter",
    specialty: "Pediatrician",
    doctorAvatar: doctor03,
    dateTime: "25 May 2025 - 02:40 PM",
    fee: 450,
    mode: "In-Person",
    status: "Cancelled",
  },
  {
    id: "APT004",
    doctorName: "Dr. David Lee",
    specialty: "Gynecologist",
    doctorAvatar: doctor04,
    dateTime: "24 May 2025 - 11:30 AM",
    fee: 310,
    mode: "In-Person",
    status: "Schedule",
  },
  {
    id: "APT005",
    doctorName: "Dr. Anna Kim",
    specialty: "Psychiatrist",
    doctorAvatar: doctor05,
    dateTime: "23 May 2025 - 04:10 PM",
    fee: 400,
    mode: "Online",
    status: "Schedule",
  },
  {
    id: "APT006",
    doctorName: "Dr. Sarah Johnson",
    specialty: "Orthopedic Surgeon",
    doctorAvatar: doctor02,
    dateTime: "20 May 2025 - 11:00 AM",
    fee: 350,
    mode: "In-Person",
    status: "Checked Out",
  },
];

export const PatientAppointmentsList: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentItem[]>(INITIAL_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("All");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredAppointments = appointments.filter((app) => {
    const matchesSearch =
      app.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (activeTab === "Upcoming") return app.status === "Schedule" || app.status === "Checked in";
    if (activeTab === "Completed") return app.status === "Checked Out";
    if (activeTab === "Cancelled") return app.status === "Cancelled";
    return true;
  });

  const confirmDelete = () => {
    if (!deleteId) return;
    setAppointments((prev) => prev.filter((a) => a.id !== deleteId));
    toast.success("Appointment removed successfully");
    setDeleteId(null);
  };

  const getStatusBadge = (status: AppointmentItem["status"]) => {
    switch (status) {
      case "Checked Out":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Checked Out
          </span>
        );
      case "Checked in":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Checked in
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Cancelled
          </span>
        );
      case "Schedule":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            Scheduled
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
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {["All", "Upcoming", "Completed", "Cancelled"].map((tab) => (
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

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search doctor or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Doctor &amp; Specialty</th>
                <th className="py-3 px-4">Appointment ID</th>
                <th className="py-3 px-4">Date &amp; Time</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No appointments found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <img
                          src={app.doctorAvatar}
                          alt={app.doctorName}
                          className="w-9 h-9 rounded-full object-cover shrink-0 mr-2.5 border border-slate-200 dark:border-slate-700"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0">
                            {app.doctorName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                            {app.specialty}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400 font-medium">
                      {app.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {app.dateTime}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      ${app.fee}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {app.mode}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(app.status)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => toast.info(`Calendar invite created for ${app.doctorName}`)}
                          className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                          title="Add to Calendar"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-32 rounded-xs">
                            <DropdownMenuItem
                              onClick={() => toast.info(`Rescheduling ${app.id}`)}
                              className="text-xs cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5 mr-2" /> Reschedule
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeleteId(app.id)}
                              className="text-xs text-rose-600 dark:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-2" /> Cancel
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cancel/Delete Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm rounded-xs text-center p-6">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/40 text-danger flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                Cancel Appointment
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to cancel this scheduled appointment?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex items-center justify-center gap-2 mt-5 w-full sm:justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteId(null)}
                className="h-8 text-xs rounded-xs"
              >
                Keep Appointment
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={confirmDelete}
                className="h-8 text-xs rounded-xs"
              >
                Yes, Cancel
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
