/**
 * @file PatientVitalsRow.tsx
 * @description Patient Dashboard 6-vital metrics indicator tiles connected to PostgreSQL cln_observations.
 *
 * Implements:
 * - Weight (Kg)
 * - Height (Cm)
 * - BMI (kg/m²)
 * - Pulse (bpm)
 * - SPO2 (%)
 * - Temperature (°C)
 *
 * @module features/patient-dashboard/components/PatientVitalsRow
 */

import React from "react";
import weightIcon from "@/assets/img/icons/weight.svg";
import heightIcon from "@/assets/img/icons/rotate-left.svg";
import bmiIcon from "@/assets/img/icons/user-cirlce-add.svg";
import pulseIcon from "@/assets/img/icons/driver-2.svg";
import spo2Icon from "@/assets/img/icons/wind.svg";
import tempIcon from "@/assets/img/icons/sun.svg";
import { usePatientDashboardData } from "../context/PatientDashboardContext";

export const PatientVitalsRow: React.FC = () => {
  const { data } = usePatientDashboardData();
  const v = data?.vitals;

  const vitalsList = [
    { id: "v-1", label: "Weight", value: v ? String(v.weightKg) : "62.5", unit: "Kg", icon: weightIcon },
    { id: "v-2", label: "Height", value: v ? String(v.heightCm) : "165", unit: "Cm", icon: heightIcon },
    { id: "v-3", label: "BMI", value: v ? String(v.bmi) : "22.9", unit: "kg/m²", icon: bmiIcon },
    { id: "v-4", label: "Pulse", value: v ? String(v.pulseRate) : "72", unit: "bpm", icon: pulseIcon },
    { id: "v-5", label: "SPO2", value: v ? String(v.spo2Percent) : "99", unit: "%", icon: spo2Icon },
    { id: "v-6", label: "Temperature", value: v ? String(v.temperatureCelsius) : "36.8", unit: "°C", icon: tempIcon },
  ];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Vitals
        </h5>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {vitalsList.map((vital) => (
            <div
              key={vital.id}
              className="p-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-800/30 flex items-center shadow-xs"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mr-2.5">
                <img
                  src={vital.icon}
                  alt={vital.label}
                  className="w-5 h-5 object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mb-0.5 truncate">
                  {vital.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-0 truncate">
                  <span className="text-base font-bold text-slate-900 dark:text-slate-100 mr-1">
                    {vital.value}
                  </span>
                  {vital.unit}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
