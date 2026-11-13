/**
 * @file PatientDoctorsList.tsx
 * @description Patient Portal doctors directory with search, specialty filtering, and direct appointment booking matching patient-doctors.html.
 *
 * @module features/patient-portal/doctors/components/PatientDoctorsList
 */

import React, { useState } from "react";
import { Search, Star, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PatientNewAppointmentModal } from "@/features/patient-dashboard/components/PatientNewAppointmentModal";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";
import doctor06 from "@/assets/img/doctors/doctor-06.jpg";
import doctor07 from "@/assets/img/doctors/doctor-07.jpg";
import doctor08 from "@/assets/img/doctors/doctor-08.jpg";

interface DoctorDirectoryItem {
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

const DOCTORS_DATA: DoctorDirectoryItem[] = [
  {
    id: "doc-1",
    name: "Dr. Mick Thompson",
    specialty: "Cardiology",
    avatar: doctor01,
    rating: 4.9,
    reviewsCount: 124,
    experience: "14+ years exp",
    clinic: "Trustcare Clinic, Las Vegas",
    fee: 400,
    available: "Available Today",
  },
  {
    id: "doc-2",
    name: "Dr. Sarah Johnson",
    specialty: "Orthopedics",
    avatar: doctor02,
    rating: 4.8,
    reviewsCount: 98,
    experience: "10+ years exp",
    clinic: "CureWell Medical, Ohio",
    fee: 370,
    available: "Tomorrow, 10:00 AM",
  },
  {
    id: "doc-3",
    name: "Dr. Emily Carter",
    specialty: "Pediatrics",
    avatar: doctor03,
    rating: 5.0,
    reviewsCount: 162,
    experience: "12+ years exp",
    clinic: "NovaCare Medical, Washington",
    fee: 450,
    available: "Available Today",
  },
  {
    id: "doc-4",
    name: "Dr. David Lee",
    specialty: "Gynecology",
    avatar: doctor04,
    rating: 4.7,
    reviewsCount: 76,
    experience: "8+ years exp",
    clinic: "Trustcare Clinic, Las Vegas",
    fee: 310,
    available: "Next: Thu 11:30 AM",
  },
  {
    id: "doc-5",
    name: "Dr. Anna Kim",
    specialty: "Psychiatry",
    avatar: doctor05,
    rating: 4.9,
    reviewsCount: 88,
    experience: "11+ years exp",
    clinic: "CureWell Medical, Ohio",
    fee: 400,
    available: "Available Today",
  },
  {
    id: "doc-6",
    name: "Dr. John Smith",
    specialty: "Neurology",
    avatar: doctor06,
    rating: 4.8,
    reviewsCount: 140,
    experience: "16+ years exp",
    clinic: "NovaCare Medical, Washington",
    fee: 450,
    available: "Friday, 02:00 PM",
  },
  {
    id: "doc-7",
    name: "Dr. Lisa White",
    specialty: "Oncology",
    avatar: doctor07,
    rating: 4.9,
    reviewsCount: 115,
    experience: "13+ years exp",
    clinic: "Trustcare Clinic, Las Vegas",
    fee: 350,
    available: "Available Today",
  },
  {
    id: "doc-8",
    name: "Dr. Patricia Brown",
    specialty: "Pulmonology",
    avatar: doctor08,
    rating: 4.6,
    reviewsCount: 65,
    experience: "9+ years exp",
    clinic: "CureWell Medical, Ohio",
    fee: 400,
    available: "Next: Mon 09:00 AM",
  },
];

export const PatientDoctorsList: React.FC = () => {
  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [bookingDoctor, setBookingDoctor] = useState<DoctorDirectoryItem | null>(null);

  const specialties = ["All", "Cardiology", "Orthopedics", "Pediatrics", "Gynecology", "Psychiatry", "Neurology", "Oncology", "Pulmonology"];

  const filteredDoctors = DOCTORS_DATA.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(search.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(search.toLowerCase()) ||
      doc.clinic.toLowerCase().includes(search.toLowerCase());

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
                <span className="text-[10px] text-slate-400 block uppercase font-medium">Fee</span>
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
