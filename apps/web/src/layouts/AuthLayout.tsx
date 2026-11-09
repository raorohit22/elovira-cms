import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../features/auth/store/useAuthStore';
import { Activity, ShieldCheck, HeartPulse, Building2 } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // If already authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Left Branding Showcase Panel */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-cyan-700 via-teal-800 to-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Abstract decorative ambient blur */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Activity className="h-6 w-6 text-cyan-300" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-white">ELOVIRA</span>
              <span className="block text-xs uppercase tracking-widest text-cyan-200/80 font-medium">
                Clinic Management System
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 my-auto py-12 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-200 text-xs font-medium mb-6">
            <ShieldCheck className="h-3.5 w-3.5" />
            Enterprise Outpatient Healthcare Platform
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Streamlined Clinical Operations, Intelligent Outpatient Care.
          </h1>
          <p className="mt-4 text-cyan-100/80 text-sm leading-relaxed">
            Unifying multi-tenant appointments, live OPD queue orchestration, electronic health
            records, e-prescriptions, pharmacy dispensing, and financial billing into one cohesive
            workspace.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold">
                <HeartPulse className="h-4 w-4" /> Real-Time OPD Queue
              </div>
              <p className="text-xs text-cyan-100/70 mt-1">
                Zero patient crowding with atomic token calling.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold">
                <Building2 className="h-4 w-4" /> Multi-Branch Isolation
              </div>
              <p className="text-xs text-cyan-100/70 mt-1">
                Strict PostgreSQL Row-Level Security per clinic.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-cyan-200/60 flex items-center justify-between border-t border-white/10 pt-6">
          <span>&copy; {new Date().getFullYear()} Elovira Healthcare Systems.</span>
          <span>ISO 27001 & HIPAA Compliant Architecture</span>
        </div>
      </div>

      {/* Right Form Card Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="flex md:hidden items-center gap-2.5 mb-8">
            <div className="h-9 w-9 rounded-lg bg-cyan-600 flex items-center justify-center text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              ELOVIRA CMS
            </span>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
};
