/**
 * @file ReceptionistDashboard.tsx
 * @description Master presentation orchestrator for the Receptionist Dashboard.
 *
 * @module features/receptionist-dashboard/components/ReceptionistDashboard
 */

import React from "react";
import { ReceptionistStatCards } from "./ReceptionistStatCards";
import { ReceptionistDailyFootfallChart } from "./ReceptionistDailyFootfallChart";
import { ReceptionistChannelChart } from "./ReceptionistChannelChart";
import { ReceptionistTodayAppointmentsTable } from "./ReceptionistTodayAppointmentsTable";
import { ReceptionistLiveQueueWidget } from "./ReceptionistLiveQueueWidget";
import { ReceptionistPaymentCollectionChart } from "./ReceptionistPaymentCollectionChart";
import { ReceptionistAppointmentRequestsWidget } from "./ReceptionistAppointmentRequestsWidget";

export const ReceptionistDashboard: React.FC = () => {
  return (
    <div className="space-y-5">
      {/* 4 KPI Stat Cards */}
      <ReceptionistStatCards />

      {/* Row 2: Daily Footfall & Appointments by Channel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <ReceptionistDailyFootfallChart />
        </div>
        <div className="xl:col-span-5">
          <ReceptionistChannelChart />
        </div>
      </div>

      {/* Row 3: Today's Appointments & Live Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <ReceptionistTodayAppointmentsTable />
        </div>
        <div className="xl:col-span-4">
          <ReceptionistLiveQueueWidget />
        </div>
      </div>

      {/* Row 4: Payment Collection Today & Appointment Requests */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4">
          <ReceptionistPaymentCollectionChart />
        </div>
        <div className="xl:col-span-8">
          <ReceptionistAppointmentRequestsWidget />
        </div>
      </div>
    </div>
  );
};
