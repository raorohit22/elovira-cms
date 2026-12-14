/**
 * @fileoverview Section B (Clinical Operations) & Section C (Front Desk & Appointments) Widgets
 * @module features/dashboard-command/components/sections/ClinicalFrontDeskWidgets
 */

import type { UnifiedClinicalSection, UnifiedFrontDeskSection } from '@elovira/contracts';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@elovira/ui';
import {
  Activity,
  AlertTriangle,
  CalendarCheck,
  Clock,
  Stethoscope,
  Users,
  Video,
} from 'lucide-react';
import { Link } from 'react-router';
import { DoctorAppointmentsChart } from '@/features/doctor-dashboard/components/DoctorAppointmentsChart';
import { DoctorAppointmentStatsDonut } from '@/features/doctor-dashboard/components/DoctorAppointmentStatsDonut';
import { DoctorAvailabilityWidget } from '@/features/doctor-dashboard/components/DoctorAvailabilityWidget';
import { DoctorMetricCounters } from '@/features/doctor-dashboard/components/DoctorMetricCounters';
import { DoctorRecentAppointmentsTable } from '@/features/doctor-dashboard/components/DoctorRecentAppointmentsTable';
import { DoctorStatCards } from '@/features/doctor-dashboard/components/DoctorStatCards';
import { UpcomingAppointmentCard } from '@/features/doctor-dashboard/components/UpcomingAppointmentCard';
import { NurseDashboard } from '@/features/nurse-dashboard/components/NurseDashboard';
import { ReceptionistDashboard } from '@/features/receptionist-dashboard/components/ReceptionistDashboard';

export function ClinicalOverviewWidget({ data }: { data?: UnifiedClinicalSection }) {
  const cards = [
    { label: 'Active Encounters', value: data?.activeEncounters ?? 0, icon: Stethoscope, tone: 'text-primary' },
    { label: 'Finalized Notes', value: data?.finalizedEncounters ?? 0, icon: CalendarCheck, tone: 'text-emerald-600' },
    { label: 'Vitals Recorded', value: data?.vitalsRecordedInRange ?? 0, icon: Activity, tone: 'text-sky-600' },
    { label: 'Critical Vitals', value: data?.criticalVitalsAlerts ?? 0, icon: AlertTriangle, tone: 'text-rose-600' },
    { label: 'Open Assessments', value: data?.pendingAssessments ?? 0, icon: Users, tone: 'text-amber-600' },
    { label: 'Telehealth Sessions', value: data?.telehealthSessions ?? 0, icon: Video, tone: 'text-indigo-600' },
  ];

  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <CardTitle className="text-sm font-bold">Clinical Operations & Care Delivery</CardTitle>
          <p className="text-xs text-muted-foreground">
            {(data?.pendingFollowups ?? 0).toLocaleString()} follow-ups pending review
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Link to="/clinical/assessments" className="font-semibold text-primary hover:underline">
            Assessments
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/nurse-queue-live" className="font-semibold text-primary hover:underline">
            Triage Queue
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xs border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">{item.label}</span>
                  <Icon className={`h-4 w-4 ${item.tone}`} />
                </div>
                <p className="mt-1.5 text-lg font-bold text-foreground">{item.value.toLocaleString()}</p>
              </div>
            );
          })}
        </div>

        {(data?.departmentVolume?.length ?? 0) > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <span className="text-xs font-medium text-muted-foreground">Active Specialties:</span>
            {data?.departmentVolume.map((dept) => (
              <Badge key={dept.specialty} variant="outline" className="rounded-xs text-xs">
                {dept.specialty}: {dept.count}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DoctorWorkbenchPanel() {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <CardTitle className="text-sm font-bold">Physician Practice Workbench</CardTitle>
        <div className="flex items-center gap-2 text-xs">
          <Link to="/doctors-appointments" className="font-semibold text-primary hover:underline">
            My Appointments
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/doctors-schedules" className="font-semibold text-primary hover:underline">
            Availability
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        <DoctorStatCards />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <UpcomingAppointmentCard />
          </div>
          <div className="lg:col-span-8">
            <DoctorAppointmentsChart />
          </div>
        </div>
        <DoctorMetricCounters />
        <DoctorRecentAppointmentsTable />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <DoctorAvailabilityWidget />
          <DoctorAppointmentStatsDonut />
        </div>
      </CardContent>
    </Card>
  );
}

export function NurseTriagePanel() {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <CardTitle className="text-sm font-bold">Nursing Triage, Vitals & Medication Rounds</CardTitle>
        <Link to="/nurse-clinical-notes" className="text-xs font-semibold text-primary hover:underline">
          Clinical Notes
        </Link>
      </CardHeader>
      <CardContent className="pt-4">
        <NurseDashboard />
      </CardContent>
    </Card>
  );
}

export function FrontDeskOverviewWidget({
  data,
  compact = false,
}: {
  data?: UnifiedFrontDeskSection;
  compact?: boolean;
}) {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <CardTitle className="text-sm font-bold">Appointments & Front Desk Operations</CardTitle>
          <p className="text-xs text-muted-foreground">
            Queue wait avg {(data?.avgWaitMinutes ?? 0).toFixed(1)} mins · Walk-ins {(data?.walkinQueueCount ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="outline" className="rounded-xs">
            <Clock className="mr-1 h-3 w-3" />
            Waiting: {(data?.waitingQueueCount ?? 0).toLocaleString()} · Called: {(data?.calledQueueCount ?? 0).toLocaleString()}
          </Badge>
          <Badge variant="outline" className="rounded-xs border-emerald-200 bg-emerald-50 text-emerald-700">
            Collected (Range): ${(data?.collectedInRange ?? 0).toLocaleString()}
          </Badge>
          <Link to="/receptionist-queue-live" className="font-semibold text-primary hover:underline">
            Live Queue
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {compact ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
            <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
              <span className="text-muted-foreground">Today&apos;s Appointments</span>
              <p className="mt-1 text-lg font-bold">{(data?.todayAppointments ?? 0).toLocaleString()}</p>
            </div>
            <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
              <span className="text-muted-foreground">Checked In (Range)</span>
              <p className="mt-1 text-lg font-bold">{(data?.checkedInCount ?? 0).toLocaleString()}</p>
            </div>
            <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
              <span className="text-muted-foreground">Waiting Queue</span>
              <p className="mt-1 text-lg font-bold">{(data?.waitingQueueCount ?? 0).toLocaleString()}</p>
            </div>
            <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
              <span className="text-muted-foreground">No-Show / Cancelled</span>
              <p className="mt-1 text-lg font-bold">
                {(data?.noShowCount ?? 0).toLocaleString()} / {(data?.cancelledCount ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
              <span className="text-muted-foreground">Avg Queue Wait</span>
              <p className="mt-1 text-lg font-bold">{(data?.avgWaitMinutes ?? 0).toFixed(1)}m</p>
            </div>
          </div>
        ) : (
          <ReceptionistDashboard />
        )}
      </CardContent>
    </Card>
  );
}
