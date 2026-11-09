import React from 'react';
import { useAuthStore } from '../../auth/store/useAuthStore';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  CheckCircle2,
  Receipt,
  UserPlus,
  CalendarPlus,
  ArrowUpRight,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { AreaChart } from '@elovira/ui/charts';

export const DashboardOverviewPage: React.FC = () => {
  const { user, activeTenant } = useAuthStore();

  const sampleOpdData = [
    { date: '08:00', patients: 12 },
    { date: '09:00', patients: 28 },
    { date: '10:00', patients: 45 },
    { date: '11:00', patients: 52 },
    { date: '12:00', patients: 38 },
    { date: '13:00', patients: 20 },
    { date: '14:00', patients: 34 },
    { date: '15:00', patients: 48 },
    { date: '16:00', patients: 40 },
    { date: '17:00', patients: 25 },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome & Context Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-cyan-800 to-teal-800 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 text-cyan-200 text-xs font-medium mb-3 backdrop-blur-sm">
            <Activity className="h-3 w-3" />
            {activeTenant?.tenantName || 'Apollo Flagship Clinic'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.firstName || 'Doctor'}
          </h1>
          <p className="mt-1 text-sm text-cyan-100/80 max-w-xl">
            Outpatient department is running smoothly. 18 patients currently registered in the
            active OPD queue.
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/patients"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold shadow-xs transition-colors"
          >
            <UserPlus className="h-4 w-4 text-cyan-700" />
            Register Patient
          </Link>
          <Link
            to="/appointments"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-700/60 hover:bg-cyan-700 text-white text-xs font-semibold border border-white/20 transition-colors"
          >
            <CalendarPlus className="h-4 w-4 text-cyan-300" />
            Book Slot
          </Link>
          <Link
            to="/opd/queue"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
          >
            <Clock className="h-4 w-4 text-white" />
            Open Queue Board
          </Link>
        </div>
      </div>

      {/* 4 Clinical KPI Number Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Today OPD Registered
            </span>
            <div className="h-8 w-8 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">64</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> +12%
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">vs. yesterday at same time</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active In Queue
            </span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">18</span>
            <span className="text-xs font-medium text-amber-600">Avg. wait 12 mins</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">3 consulting now</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Encounters
            </span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">46</span>
            <span className="text-xs font-semibold text-teal-600">72% of daily quota</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Signed electronic SOAP notes
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Today Collections
            </span>
            <div className="h-8 w-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">₹ 42,850</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Consultation & Lab Tariffs</span>
        </div>
      </div>

      {/* OPD Hourly Arrival Volume Chart */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Hourly OPD Patient Flow
            </h2>
            <p className="text-xs text-slate-500">
              Patient check-ins and queue arrivals across outpatient consulting hours.
            </p>
          </div>
          <Link
            to="/opd/queue"
            className="text-xs text-cyan-600 hover:text-cyan-800 font-semibold flex items-center gap-1"
          >
            Live Calling Board <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="h-72 w-full">
          <AreaChart data={sampleOpdData} x="date" y="patients" smooth />
        </div>
      </div>
    </div>
  );
};
