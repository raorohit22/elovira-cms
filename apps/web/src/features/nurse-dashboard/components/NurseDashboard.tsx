/**
 * @file NurseDashboard.tsx
 * @description Master presentation orchestrator for the Nurse Dashboard.
 *
 * @module features/nurse-dashboard/components/NurseDashboard
 */

import React from "react";
import { NurseStatCards } from "./NurseStatCards";
import { NurseVitalsTrendChart } from "./NurseVitalsTrendChart";
import { NurseWardOccupancyChart } from "./NurseWardOccupancyChart";
import { NurseLiveVitalsTable } from "./NurseLiveVitalsTable";
import { NurseMedicationScheduleWidget } from "./NurseMedicationScheduleWidget";
import { NurseWardActivityChart } from "./NurseWardActivityChart";
import { NurseShiftHandoverWidget } from "./NurseShiftHandoverWidget";

export const NurseDashboard: React.FC = () => {
  return (
    <div className="space-y-5">
      {/* KPI Stat Cards */}
      <NurseStatCards />

      {/* Row 2: Vitals Trend & Ward Occupancy */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <NurseVitalsTrendChart />
        </div>
        <div className="xl:col-span-5">
          <NurseWardOccupancyChart />
        </div>
      </div>

      {/* Row 3: Live Patient Vitals Table & Medication Schedule */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <NurseLiveVitalsTable />
        </div>
        <div className="xl:col-span-4">
          <NurseMedicationScheduleWidget />
        </div>
      </div>

      {/* Row 4: Weekly Ward Activity & Shift Handover Notes */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6">
          <NurseWardActivityChart />
        </div>
        <div className="xl:col-span-6">
          <NurseShiftHandoverWidget />
        </div>
      </div>
    </div>
  );
};
