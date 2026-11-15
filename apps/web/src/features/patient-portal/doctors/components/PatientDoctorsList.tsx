/**
 * @file PatientDoctorsList.tsx
 * @description Patient Portal doctors directory with live clinical provider queries, specialty filtering, and direct appointment booking.
 *
 * @module features/patient-portal/doctors/components/PatientDoctorsList
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Search, Star, Calendar, MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { PatientNewAppointmentModal } from "@/features/patient-dashboard/components/PatientNewAppointmentModal";

import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";
import doctor06 from "@/assets/img/doctors/doctor-06.jpg";
import doctor07 from "@/assets/img/doctors/doctor-07.jpg";
import doctor08 from "@/assets/img/doctors/doctor-08.jpg";

const DOCTOR_AVATARS = [
  doctor01,
  doctor02,
  doctor03,
  doctor04,
  doctor05,
  doctor06,
  doctor07,
  doctor08,
];

export interface DoctorDirectoryItem {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  rating: number;
  reviewsCount: number;
  experience: string;
  clinic: string;
  fee: number;
  available: string;
}

export const PatientDoctorsList: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorDirectoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [bookingDoctor, setBookingDoctor] = useState<DoctorDirectoryItem | null>(null);

  // Fetch verified active practitioners from PostgreSQL backend
  const fetchDoctors = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiClient.get<DoctorDirectoryItem[]>("/clinic/patient-portal/doctors");
      if (Array.isArray(data)) {
        const mapped = data.map((doc, idx) => ({
          ...doc,
          avatar: DOCTOR_AVATARS[idx % DOCTOR_AVATARS.length],
        }));
        setDoctors(mapped);
      }
    } catch {
      toast.error("Failed to load doctors directory");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // Derive unique specialties from loaded practitioners
  const specialties = useMemo(() => {
    const list = Array.from(new Set(doctors.map((d) => d.specialty))).filter(Boolean);
    return ["All", ...list];
  }, [doctors]);

  const filteredDoctors = doctors.filter((doc) => {
    const term = search.toLowerCase();
    const matchesSearch =
      doc.name.toLowerCase().includes(term) ||
      doc.specialty.toLowerCase().includes(term) ||
      doc.clinic.toLowerCase().includes(term);

    if (!matchesSearch) return false;
    if (selectedSpecialty !== "All" && doc.specialty !== selectedSpecialty) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Search and Specialty Filter */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {specialties.map((spec) => (
              <Button
                key={spec}
                variant={selectedSpecialty === spec ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSpecialty(spec)}
                className={`h-8 text-xs rounded-xs font-semibold ${
                  selectedSpecialty === spec
                    ? "bg-primary text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {spec}
              </Button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search doctor or clinic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin mb-2" />
          <p className="text-xs">Loading medical practitioners directory...</p>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500">
          No medical specialists found matching your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDoctors.map((doc) => (
            <div
              key={doc.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={doc.avatar}
                    alt={doc.name}
                    className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-slate-100 dark:border-slate-700 shadow-xs"
                  />
                  <div className="min-w-0">
                    <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                      {doc.name}
                    </h6>
                    <p className="text-[11px] font-medium text-primary truncate mb-1">
                      {doc.specialty}
                    </p>
                    <div className="flex items-center text-[11px] text-amber-500 font-semibold">
                      <Star className="w-3 h-3 fill-amber-400 stroke-amber-400 mr-1" />
                      {doc.rating}{" "}
                      <span className="text-slate-400 font-normal ml-1">
                        ({doc.reviewsCount})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 py-2 border-y border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                  <div className="flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                    <span className="truncate">{doc.clinic}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      {doc.available}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">
                    Fee
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    ${doc.fee}
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={() => setBookingDoctor(doc)}
                  className="h-7 text-xs rounded-xs bg-primary hover:bg-primary/95 text-white font-medium"
                >
                  Book Visit
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Dialog */}
      <PatientNewAppointmentModal
        open={!!bookingDoctor}
        onOpenChange={(open) => {
          if (!open) setBookingDoctor(null);
        }}
      />
    </div>
  );
};
