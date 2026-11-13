/**
 * Doctor Bio & Credentials Section Component
 *
 * Implements clinical biography, credentials timeline, and honors matching `doctor-details.html`:
 * - Uses shadcn/ui Card, CardHeader, CardTitle, CardContent, and Button components.
 * - Short bio summary with collapsible "See More / See Less" expansion.
 * - Education history activity feed / timeline.
 * - Honors, accolades, and awards list.
 * - Board certifications list.
 *
 * @module features/doctors/components/DoctorBioSection
 */

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Award,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Doctor } from "../types/doctor";

export interface DoctorBioSectionProps {
  doctor: Doctor;
}

/**
 * DoctorBioSection Component
 *
 * Container rendering clinical experience, academic pedigree, and accolades using shadcn/ui.
 */
export const DoctorBioSection: React.FC<DoctorBioSectionProps> = ({
  doctor,
}) => {
  const [isBioExpanded, setIsBioExpanded] = useState(false);

  return (
    <div className="space-y-4">
      {/* Short Bio Card */}
      <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="p-4 sm:p-5 pb-0">
          <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Short Bio
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-3">
          <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
            <p className="m-0">{doctor.bio}</p>
            {isBioExpanded && (
              <p className="m-0 pt-2 text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                Dr. {doctor.name.replace(/^Dr\.\s*/, "")} is dedicated to providing
                patient-centered care and emphasizes building long-term relationships
                with patients, adhering strictly to current clinical guidelines and
                modern evidence-based standards.
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsBioExpanded(!isBioExpanded)}
            className="mt-3 h-auto p-0 text-xs font-semibold text-primary hover:text-primary-hover hover:bg-transparent inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>{isBioExpanded ? "See Less" : "See More"}</span>
            {isBioExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Education Information Card */}
      <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="p-4 sm:p-5 pb-0">
          <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" />
            Education Information
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-4">
          <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {(doctor.education && doctor.education.length > 0
              ? doctor.education
              : [
                  {
                    institution: "Boston Medicine Institution",
                    degree: "MD",
                    period: "25 May 1990 - 29 Jan 1992",
                  },
                  {
                    institution: "Harvard Medical School, Boston",
                    degree: "MBBS",
                    period: "25 May 1985 - 29 Jan 1990",
                  },
                ]
            ).map((item, idx) => (
              <div key={idx} className="relative">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-white dark:border-slate-900" />
                <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 m-0">
                  {item.institution} - {item.degree}
                </h6>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 m-0">
                  {item.period}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Awards & Recognition Card */}
      <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="p-4 sm:p-5 pb-0">
          <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0 flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            Awards & Recognition
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-4">
          <div className="space-y-3.5">
            {(doctor.awards && doctor.awards.length > 0
              ? doctor.awards
              : [
                  {
                    title: "Top Doctor Award (2023)",
                    description:
                      "Recognized by U.S. News & World Report for outstanding achievements in family medicine.",
                  },
                  {
                    title: "Patient Choice Award (2022)",
                    description:
                      "Awarded by Vitals.com for consistently receiving high patient ratings in satisfaction and care.",
                  },
                ]
            ).map((award, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="p-1 rounded-sm bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                  <Award className="w-4 h-4" />
                </span>
                <div>
                  <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 m-0">
                    {award.title}
                  </h6>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 m-0 leading-relaxed">
                    {award.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Certifications Card */}
      <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="p-4 sm:p-5 pb-0">
          <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Certifications
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-4">
          <div className="space-y-2.5">
            {(doctor.certifications && doctor.certifications.length > 0
              ? doctor.certifications
              : [
                  "Certification by the American Board of Family Medicine (ABFM), 2015",
                  "Advanced Cardiac Life Support (ACLS) Certified Provider",
                ]
            ).map((cert, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="p-1 rounded-sm bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 m-0">
                  {typeof cert === "string" ? cert : (cert as any).title}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
