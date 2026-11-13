/**
 * Doctor Profile Attributes Sidebar Component
 *
 * Implements sidebar panel matching preclinic `doctor-details.html`:
 * - Uses shadcn/ui Card, CardHeader, CardTitle, CardContent, and Avatar components.
 * - Medical License Number.
 * - Phone number link.
 * - Email address mailto.
 * - Practice Clinic location.
 * - Date of Birth (DOB).
 * - Blood Group indicator.
 * - Experience duration.
 * - Gender identity.
 *
 * @module features/doctors/components/DoctorAboutSidebar
 */

import React from "react";
import {
  FileText,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Droplet,
  Briefcase,
  User,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Doctor } from "../types/doctor";

export interface DoctorAboutSidebarProps {
  doctor: Doctor;
}

/**
 * DoctorAboutSidebar Component
 *
 * Quick-facts sidebar card for doctor details view with cohesive styling.
 */
export const DoctorAboutSidebar: React.FC<DoctorAboutSidebarProps> = ({
  doctor,
}) => {
  const items = [
    {
      icon: FileText,
      label: "Medical License Number",
      value: doctor.licenseNumber || "ML566659898",
      isLink: false,
    },
    {
      icon: Phone,
      label: "Phone Number",
      value: doctor.phone,
      isLink: true,
      href: `tel:${doctor.phone}`,
    },
    {
      icon: Mail,
      label: "Email Address",
      value: doctor.email,
      isLink: true,
      href: `mailto:${doctor.email}`,
    },
    {
      icon: MapPin,
      label: "Location",
      value: doctor.location || "4150 Hiney Road, Las Vegas, NV 89109",
      isLink: false,
    },
    {
      icon: Calendar,
      label: "DOB",
      value: doctor.dob || "25 Jan 1990",
      isLink: false,
    },
    {
      icon: Droplet,
      label: "Blood Group",
      value: doctor.bloodGroup || "O +ve",
      isLink: false,
    },
    {
      icon: Briefcase,
      label: "Years of Experience",
      value: doctor.experience || "15+ Years",
      isLink: false,
    },
    {
      icon: User,
      label: "Gender",
      value: doctor.gender || "Male",
      isLink: false,
    },
  ];

  return (
    <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
      <CardHeader className="p-4 sm:p-5 pb-0">
        <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0">
          Doctor Information
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-4">
        <div className="space-y-4">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-start gap-3">
                <Avatar className="w-9 h-9 rounded-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5">
                  <AvatarFallback className="bg-transparent text-slate-600 dark:text-slate-300">
                    <Icon className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <h6 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-0.5 m-0">
                    {item.label}
                  </h6>
                  {item.isLink && item.href ? (
                    <a
                      href={item.href}
                      className="text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-primary transition-colors block truncate"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 m-0 leading-snug">
                      {item.value}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
