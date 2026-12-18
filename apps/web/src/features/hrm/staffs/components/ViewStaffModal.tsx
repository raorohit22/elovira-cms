/**
 * @file ViewStaffModal.tsx
 * @description Centered Modal dialog for viewing detailed staff member profile and salary history.
 * Matches #view_staff in staffs.html.
 *
 * Implements:
 * - Profile header box with avatar, staff ID, name, designation, and status badge
 * - "Basic Info" tab displaying all personal, contact, and address fields
 * - "Salary Info" tab displaying payroll credit transaction ledger
 *
 * @module features/hrm/staffs/components/ViewStaffModal
 */

import React from "react";
import {
  Modal,
  Button,
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import {
  User,
  Phone,
  Mail,
  Calendar,
  HeartPulse,
  Briefcase,
  MapPin,
  Clock,
  ShieldCheck,
} from "lucide-react";
import type { Staff } from "../types/staff";

export interface ViewStaffModalProps {
  isOpen: boolean;
  staff: Staff | null;
  onClose: () => void;
  onEdit?: (staff: Staff) => void;
}

export const ViewStaffModal: React.FC<ViewStaffModalProps> = ({
  isOpen,
  staff,
  onClose,
  onEdit,
}) => {
  if (!staff) return null;

  const isAvailable = staff.status === "Available";
  const salaryHistory = staff.salaryHistory || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Staff Details"
      className="sm:max-w-2xl"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <div className="space-y-5">
        {/* Profile Header Box */}
        <div className="flex items-center gap-4 p-4 rounded-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {staff.avatar ? (
            <img
              src={staff.avatar}
              alt={staff.name}
              className="w-16 h-16 rounded-xs object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
              <User className="w-8 h-8" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <span className="text-xs font-mono font-medium text-primary block mb-0.5">
              {staff.staffId}
            </span>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {staff.name}
              </h3>
              <Badge
                variant="outline"
                className={
                  isAvailable
                    ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-[11px] font-medium px-2 py-0.2 rounded-sm"
                    : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-[11px] font-medium px-2 py-0.2 rounded-sm"
                }
              >
                {staff.status}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {staff.designation} &bull;{" "}
              <span className="text-slate-700 dark:text-slate-300">
                {staff.role}
              </span>
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="w-full grid grid-cols-2 rounded-xs border border-slate-200 dark:border-slate-800 p-1 bg-slate-100 dark:bg-slate-900/60">
            <TabsTrigger
              value="basic"
              className="rounded-xs text-xs font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-xs"
            >
              Basic Info
            </TabsTrigger>
            <TabsTrigger
              value="salary"
              className="rounded-xs text-xs font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-xs"
            >
              Salary Info
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Basic Info */}
          <TabsContent value="basic" className="pt-4">
            <div className="rounded-xs border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900/40 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                {/* Gender */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Gender</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {staff.gender}
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Phone Number</p>
                  <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {staff.phone}
                  </p>
                </div>

                {/* Email */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Email</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {staff.email}
                  </p>
                </div>

                {/* Date of Joining */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Date of Joining</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {staff.joiningDate}
                  </p>
                </div>

                {/* Date of Birth */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Date of Birth</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {staff.dob}
                  </p>
                </div>

                {/* Blood Group */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Blood Group</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                    {staff.bloodGroup}
                  </p>
                </div>

                {/* Staff Type */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Staff Type</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {staff.staffType}
                  </p>
                </div>

                {/* Role/Department */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Role</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    {staff.role}
                  </p>
                </div>

                {/* Country / State */}
                <div>
                  <p className="text-slate-400 font-medium mb-1">Region</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {staff.city ? `${staff.city}, ` : ""}
                    {staff.state ? `${staff.state}, ` : ""}
                    {staff.country}
                  </p>
                </div>

                {/* Full Address */}
                <div className="sm:col-span-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-slate-400 font-medium mb-1">Full Address</p>
                  <p className="font-normal text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      {staff.addressLine1}
                      {staff.addressLine2 ? `, ${staff.addressLine2}` : ""}
                      {staff.city ? `, ${staff.city}` : ""}
                      {staff.state ? `, ${staff.state}` : ""}
                      {staff.country ? `, ${staff.country}` : ""}
                      {staff.pincode ? ` - ${staff.pincode}` : ""}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Salary Info */}
          <TabsContent value="salary" className="pt-4">
            <div className="rounded-xs border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/40">
              <Table className="text-xs">
                <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="py-2.5 px-4 h-auto font-semibold">Credit Date</TableHead>
                    <TableHead className="py-2.5 px-4 h-auto font-semibold">Amount</TableHead>
                    <TableHead className="py-2.5 px-4 h-auto font-semibold">Salary For</TableHead>
                    <TableHead className="py-2.5 px-4 h-auto font-semibold text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {salaryHistory.length > 0 ? (
                    salaryHistory.map((rec) => (
                      <TableRow
                        key={rec.id}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <TableCell className="py-2.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                          {rec.creditDate}
                        </TableCell>
                        <TableCell className="py-2.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                          ${rec.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                          {rec.salaryFor}
                        </TableCell>
                        <TableCell className="py-2.5 px-4 text-right">
                          <Badge
                            variant="outline"
                            className="border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-medium px-2 py-0.2 rounded-sm"
                          >
                            {rec.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-6 text-center text-slate-400 italic"
                      >
                        No payroll records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm text-xs font-medium"
          >
            Close
          </Button>
          {onEdit && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(staff);
              }}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
            >
              Edit Staff
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
