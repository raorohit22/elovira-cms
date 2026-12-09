/**
 * Clinic Doctor Schedule Route Orchestrator
 * @module routes/clinic/doctors/doctor-schedule
 */

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DoctorScheduleTableView } from "@/features/doctors/components/DoctorScheduleTableView";
import { ScheduleDetailsModal } from "@/features/doctors/components/ScheduleDetailsModal";
import type { Doctor } from "@/features/doctors/types/doctor";
import { PageHeader } from "@/components/common/PageHeader";
import { useDeleteDoctor, useDoctors } from "@/lib/hooks/use-doctors";
import defaultDocAvatar from "@/assets/img/doctors/doctor-01.jpg";

export const Route = createFileRoute("/clinic/doctors/doctor-schedule")({
  component: DoctorSchedulePage,
});

function DoctorSchedulePage() {
  const { data: apiDocs = [], isLoading } = useDoctors(1, 100);
  const deleteDoctor = useDeleteDoctor();
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const doctorsList = useMemo<Doctor[]>(
    () =>
      apiDocs.map((d) => ({
        id: d.id,
        name: `Dr. ${d.firstName} ${d.lastName}`.trim(),
        specialization: d.specialty as Doctor["specialization"],
        department: d.specialty,
        qualification: "MD",
        avatar: defaultDocAvatar,
        status: d.isActive ? "Available" : "Unavailable",
        availableDate: "Mon - Fri",
        consultationFee: Number(d.consultationFee ?? 0),
        consultationDuration: "20 min",
        clinic: "Elovira Central Clinic",
        phone: d.phone || "—",
        email: d.email || "",
        location: "",
        dob: "",
        bloodGroup: "",
        experience: "",
        gender: "",
        licenseNumber: d.licenseNumber,
        bio: "",
      })),
    [apiDocs],
  );

  const handleDeleteDoctor = async (doctor: Doctor) => {
    try {
      await deleteDoctor.mutateAsync(doctor.id);
      toast.success(`Removed ${doctor.name} from active roster`);
    } catch {
      toast.error("Failed to remove practitioner");
    }
  };

  const handleSaveSchedule = (scheduleData: {
    doctorId: string;
    fromTime: string;
    toTime: string;
  }) => {
    toast.success(`Schedule window updated (${scheduleData.fromTime} - ${scheduleData.toTime})`);
    setIsScheduleModalOpen(false);
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "/clinic/doctors" }, { title: "Doctor Schedule" }]}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="rounded-sm bg-primary/10 text-primary border-primary/20 font-medium text-xs px-2 py-0.5">
              Total Doctors : {doctorsList.length}
            </Badge>
            <Button
              size="sm"
              disabled={doctorsList.length === 0}
              onClick={() => {
                setSelectedDoctor(doctorsList[0] ?? null);
                setIsScheduleModalOpen(true);
              }}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Schedule
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-xs text-muted-foreground gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading doctor schedules...
        </div>
      ) : (
        <DoctorScheduleTableView
          doctors={doctorsList}
          onEdit={(doc) => {
            setSelectedDoctor(doc);
            setIsScheduleModalOpen(true);
          }}
          onDelete={handleDeleteDoctor}
        />
      )}

      <ScheduleDetailsModal
        isOpen={isScheduleModalOpen}
        onClose={setIsScheduleModalOpen}
        doctor={selectedDoctor}
        onSave={handleSaveSchedule}
      />
    </div>
  );
}
export default DoctorSchedulePage;
