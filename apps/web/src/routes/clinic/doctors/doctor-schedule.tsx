/**
 * Clinic Doctor Schedule Route Orchestrator
 *
 * Route endpoint (`/clinic/doctors/doctor-schedule`):
 * - Displays weekly availability schedules for clinical physicians matching `doctor-schedule.html`.
 * - Multi-criterion filtering and full export capability.
 * - Interactive circular day badges (M, T, W, T, F, S, S) for toggling availability.
 * - "+ Add Schedule" CTA and interactive ScheduleDetailsModal with DatePicker and TimePicker.
 * - Seamless editing of doctor schedules.
 *
 * @module routes/clinic/doctors/doctor-schedule
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DoctorScheduleTableView } from "@/features/doctors/components/DoctorScheduleTableView";
import { ScheduleDetailsModal } from "@/features/doctors/components/ScheduleDetailsModal";
import { INITIAL_DOCTORS } from "@/features/doctors/services/doctorData";
import type { Doctor } from "@/features/doctors/types/doctor";
import { PageHeader } from "@/components/common/PageHeader";

export const Route = createFileRoute("/clinic/doctors/doctor-schedule")({
  component: DoctorSchedulePage,
});

/**
 * DoctorSchedulePage Component
 *
 * Primary scheduling roster for clinical staff.
 */
function DoctorSchedulePage() {
  const [doctorsList, setDoctorsList] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const handleEditDoctor = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setIsScheduleModalOpen(true);
  };

  const handleDeleteDoctor = (doctor: Doctor) => {
    if (window.confirm(`Are you sure you want to remove ${doctor.name} from schedule?`)) {
      setDoctorsList((prev) => prev.filter((d) => d.id !== doctor.id));
    }
  };

  const handleSaveSchedule = (scheduleData: {
    doctorId: string;
    fromTime: string;
    toTime: string;
  }) => {
    alert(`Schedule for doctor updated (${scheduleData.fromTime} - ${scheduleData.toTime})!`);
    setIsScheduleModalOpen(false);
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinic", path: "/clinic/doctors" },
          { title: "Doctor Schedule" },
        ]}
        actions={(
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-sm bg-primary/10 text-primary border-primary/20 font-medium text-xs px-2 py-0.5"
            >
              Total Doctors : {doctorsList.length}
            </Badge>
            <Button
              size="sm"
              onClick={() => {
                setSelectedDoctor(doctorsList[0]);
                setIsScheduleModalOpen(true);
              }}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Schedule
            </Button>
          </div>
        )}
      />

      {/* Schedule Data Table */}
      <DoctorScheduleTableView
        doctors={doctorsList}
        onEdit={handleEditDoctor}
        onDelete={handleDeleteDoctor}
      />

      {/* Schedule Details Modal with DatePicker & TimePicker */}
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
