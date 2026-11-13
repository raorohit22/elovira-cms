/**
 * Popular Doctors Directory Widget Component
 *
 * Displays top-rated attending physicians on the Admin Dashboard:
 * - Physician photo thumbnail, clinical specialty, and active availability indicator.
 * - Total appointment booking volumes.
 * - Time period filter selector (Weekly, Monthly, Yearly).
 *
 * @module components/dashboard/PopularDoctorsGrid
 */

import { ChevronDown } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";

export function PopularDoctorsGrid() {
  const doctors = [
    {
      id: 1,
      name: "Dr. Alex Morgan",
      specialty: "Cardiologist",
      image: doctor01,
      bookings: 258,
      online: true,
    },
    {
      id: 2,
      name: "Dr. Emily Carter",
      specialty: "Pediatrician",
      image: doctor03,
      bookings: 125,
      online: true,
    },
    {
      id: 3,
      name: "Dr. David Lee",
      specialty: "Gynecologist",
      image: doctor04,
      bookings: 115,
      online: false,
    },
  ];

  return (
    <div className="card shadow-xs flex-1 w-full border border-[var(--color-border)] bg-[var(--color-card)] rounded-sm overflow-hidden flex flex-col mb-4">
      <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
        <h5 className="font-bold mb-0 text-[18px] text-[var(--color-foreground)]">Popular Doctors</h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="px-2 h-7 text-[13px] font-medium border border-[var(--color-border)] bg-transparent text-[var(--color-foreground)] shadow-xs hover:bg-muted"
            >
              Weekly <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Monthly</DropdownMenuItem>
            <DropdownMenuItem>Weekly</DropdownMenuItem>
            <DropdownMenuItem>Yearly</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="border border-[var(--color-border)] shadow-xs p-3 rounded-sm bg-transparent">
              <div className="flex items-center mb-3">
                <Link to="/" className="relative flex-shrink-0 mr-2 h-[40px] w-[40px]">
                  {doctor.online && (
                    <span className="absolute bottom-0 right-0 pr-1 flex items-center justify-center">
                      <span className="h-3 w-3 rounded-full border border-white bg-success"></span>
                    </span>
                  )}
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="h-full w-full rounded-full object-cover"
                  />
                </Link>
                <div className="overflow-hidden">
                  <h6 className="text-[14px] mb-1 truncate">
                    <Link to="/" className="font-semibold text-[var(--color-foreground)] hover:text-primary transition-colors">
                      {doctor.name}
                    </Link>
                  </h6>
                  <p className="mb-0 text-[13px] text-[var(--color-muted-foreground)]">
                    {doctor.specialty}
                  </p>
                </div>
              </div>
              <p className="mb-0 text-[14px] text-[var(--color-muted-foreground)]">
                <span className="text-[var(--color-foreground)] font-semibold">{doctor.bookings}</span> Bookings
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
