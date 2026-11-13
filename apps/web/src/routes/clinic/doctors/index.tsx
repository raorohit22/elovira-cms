/**
 * Clinic Doctors Directory Route Orchestrator
 *
 * Route endpoint (`/clinic/doctors/`):
 * - Primary physician directory under Clinic -> Doctors navigation.
 * - Displays all clinical doctors in either a responsive Grid or TanStack Data Table list view.
 * - Standardized enterprise `PageHeader` with breadcrumbs ("Clinic / Doctors").
 * - Right-side action bar: List / Grid switcher and "+ Add Doctor" button.
 * - Seamlessly routes to `/clinic/doctors/add-doctor`, `/clinic/doctors/doctor-details`, and `/clinic/doctors/edit-doctor`.
 *
 * @module routes/clinic/doctors/index
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, LayoutGrid, List as ListIcon } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DoctorCard } from "@/features/doctors/components/DoctorCard";
import { DoctorTableView } from "@/features/doctors/components/DoctorTableView";
import { INITIAL_DOCTORS } from "@/features/doctors/services/doctorData";
import type { Doctor } from "@/features/doctors/types/doctor";

interface DoctorsSearchParams {
  view?: "grid" | "list";
}

export const Route = createFileRoute("/clinic/doctors/")({
  validateSearch: (search: Record<string, unknown>): DoctorsSearchParams => ({
    view: search.view === "list" ? "list" : "grid",
  }),
  component: DoctorsPage,
});

/**
 * DoctorsPage Component
 *
 * Primary enterprise directory for clinical physicians and specialists.
 */
function DoctorsPage() {
  const navigate = useNavigate();
  const { view: initialView } = Route.useSearch();
  const [viewMode, setViewMode] = useState<"grid" | "list">(initialView || "grid");
  const [doctorsList, setDoctorsList] = useState<Doctor[]>(INITIAL_DOCTORS);

  const handleEditDoctor = (doctor: Doctor) => {
    navigate({
      to: "/clinic/doctors/edit-doctor",
      search: { id: doctor.id },
    });
  };

  const handleDeleteDoctor = (doctor: Doctor) => {
    if (window.confirm(`Are you sure you want to remove ${doctor.name}?`)) {
      setDoctorsList((prev) => prev.filter((d) => d.id !== doctor.id));
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Standardized PageHeader with Breadcrumbs & Action Toolbar */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinic", path: "#" },
          { title: "Doctors" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {/* View Toggles (List vs Grid) */}
            <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-sm shadow-xs p-0.5 gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setViewMode("list")}
                title="List View"
                className={`w-7 h-7 rounded-sm p-0 transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-slate-100 dark:bg-slate-800 text-primary"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
              >
                <ListIcon className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setViewMode("grid")}
                title="Grid View"
                className={`w-7 h-7 rounded-sm p-0 transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-slate-100 dark:bg-slate-800 text-primary"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
            </div>

            {/* Add Doctor Button */}
            <Link to="/clinic/doctors/add-doctor">
              <Button
                size="sm"
                className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Add Doctor
              </Button>
            </Link>
          </div>
        }
      />

      {/* Content View: Grid or List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctorsList.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
              onEdit={handleEditDoctor}
              onDelete={handleDeleteDoctor}
            />
          ))}
        </div>
      ) : (
        <DoctorTableView
          doctors={doctorsList}
          onEdit={handleEditDoctor}
          onDelete={handleDeleteDoctor}
        />
      )}
    </div>
  );
}
export default DoctorsPage;
