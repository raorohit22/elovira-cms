/**
 * @file ConsultationPatientCard.tsx
 * @description Patient demographic and clinical appointment summary card for active telehealth consultation.
 *
 * @module features/doctor-portal/consultations/components/ConsultationPatientCard
 */

import React from "react";
import user04 from "@/assets/img/users/user-04.jpg";

export interface PatientSummaryData {
  patientId: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientGender: string;
  patientBloodGroup: string;
  appointmentDate: string;
  clinicalReason: string;
  department: string;
}

interface ConsultationPatientCardProps {
  patient: PatientSummaryData;
}

export const ConsultationPatientCard: React.FC<ConsultationPatientCardProps> = ({ patient }) => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
      <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
        Basic Information
      </h5>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Patient Profile */}
        <div className="lg:col-span-5 flex items-center gap-3">
          <img
            src={user04}
            alt={patient.patientName}
            className="w-16 h-16 rounded-xs object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <span className="inline-block text-[11px] font-semibold text-info px-2 py-0.5 rounded-sm border border-info/30 mb-1">
              #{patient.patientMrn}
            </span>
            <h5 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-0.5 truncate">
              {patient.patientName}
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-0 truncate">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Reason:
              </span>{" "}
              {patient.clinicalReason}
            </p>
          </div>
        </div>

        {/* Demographics Details Grid */}
        <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xs border border-slate-200/80 dark:border-slate-800">
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">Age</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {patient.patientAge} Years
              </p>
              <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">Department</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {patient.department}
              </p>
            </div>

            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">Date</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2 truncate">
                {patient.appointmentDate}
              </p>
              <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">Gender</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {patient.patientGender}
              </p>
            </div>

            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">Blood Group</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {patient.patientBloodGroup}
              </p>
              <p className="text-slate-500 dark:text-slate-400 mb-0.5 font-medium">Consultation</p>
              <p className="font-semibold text-info">Online</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
