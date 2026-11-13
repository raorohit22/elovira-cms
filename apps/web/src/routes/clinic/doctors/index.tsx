/**
 * Clinic Doctors Directory Route Orchestrator
 *
 * Route endpoint (`/clinic/doctors/`):
 * - Fetches doctor data from the API via React Query hooks.
 * - Falls back to mock INITIAL_DOCTORS when the backend is unavailable.
 * - Displays doctors in Grid or TanStack Data Table list view.
 * - Standardized enterprise `PageHeader` with breadcrumbs ("Clinic / Doctors").
 *
 * @module routes/clinic/doctors/index
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Plus, LayoutGrid, List as ListIcon, Loader2 } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DoctorCard } from "@/features/doctors/components/DoctorCard";
import { DoctorTableView } from "@/features/doctors/components/DoctorTableView";
import { INITIAL_DOCTORS } from "@/features/doctors/services/doctorData";
import type { Doctor } from "@/features/doctors/types/doctor";
import { useDoctors } from "@/lib/hooks/use-doctors";

interface DoctorsSearchParams {
  view?: "grid" | "list";
}

export const Route = createFileRoute("/clinic/doctors/")(  {
  validateSearch: (search: Record<string, unknown>): DoctorsSearchParams => ({
    view: search.view === "list" ? "list" : "grid",
  }),
  component: DoctorsPage,
});

/**
 * Adapts the API doctor shape to the presentational Doctor type.
 */
function adaptApiDoctor(apiDoc: Record<string, unknown>): Doctor {
  return {
    id: String(apiDoc.id ?? ''),
    name: String(apiDoc.fullName ?? ''),
    specialization: (String(apiDoc.specialization ?? 'General Practitioner')) as Doctor['specialization'],
    department: String(apiDoc.departmentName ?? ''),
    qualification: String(apiDoc.qualification ?? ''),
    avatar: String(apiDoc.avatar ?? '/src/assets/img/doctors/doctor-01.jpg'),
    status: apiDoc.status === 'active' ? 'Available'
      : apiDoc.status === 'on-leave' ? 'On Leave'
      : 'Unavailable',
    availableDate: '',
    consultationFee: Number(apiDoc.consultationFee ?? 0),
    consultationDuration: '30 min',
    clinic: '',
    phone: String(apiDoc.phone ?? '—'),
    email: String(apiDoc.email ?? ''),
    location: '',
    dob: '',
    bloodGroup: '',
    experience: apiDoc.experience ? `${apiDoc.experience} years` : '',
    gender: '',
    licenseNumber: String(apiDoc.licenseNumber ?? ''),
    bio: '',
  };
}

/**
 * DoctorsPage Component — uses live API data with graceful fallback to mock data.
 */
function DoctorsPage() {
  const navigate = useNavigate();
  const { view: initialView } = Route.useSearch();
  const [viewMode, setViewMode] = useState<"grid" | "list">(initialView || "grid");

  // Fetch from API
  const { data: apiData, isLoading, isError } = useDoctors(1, 100);

  // Adapt API data or fall back to mock
  const doctorsList = useMemo<Doctor[]>(() => {
    if (apiData?.data && apiData.data.length > 0) {
      return apiData.data.map((d) =>
        adaptApiDoctor(d as unknown as Record<string, unknown>),
      );
    }
    return INITIAL_DOCTORS;
  }, [apiData]);

  const handleEditDoctor = (doctor: Doctor) => {
    navigate({
      to: "/clinic/doctors/edit-doctor",
      search: { id: doctor.id },
    });
  };

  const handleDeleteDoctor = (doctor: Doctor) => {
    if (window.confirm(`Are you sure you want to remove ${doctor.name}?`)) {
      // API delete would be handled via mutation hook in production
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

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading doctors...</span>
        </div>
      )}

      {/* API Error Notice */}
      {isError && !isLoading && (
        <div className="rounded-sm border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-4 py-2 text-xs text-amber-700 dark:text-amber-400">
          Unable to connect to the server. Showing sample data.
        </div>
      )}

      {/* Content View: Grid or List */}
      {!isLoading && viewMode === "grid" ? (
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
      ) : !isLoading ? (
        <DoctorTableView
          doctors={doctorsList}
          onEdit={handleEditDoctor}
          onDelete={handleDeleteDoctor}
        />
      ) : null}
    </div>
  );
}
export default DoctorsPage;
