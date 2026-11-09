import React from 'react';
import { useAuthStore } from '../features/auth/store/useAuthStore';
import { Activity, Building2, LogOut, Shield, Bell } from 'lucide-react';

export const AppHeader: React.FC = () => {
  const { user, activeTenant, activeBranchId, setActiveBranch, logout } = useAuthStore();

  const clinicBranches = [
    { id: 'branch_main', name: 'Main Flagship Clinic (MAIN-01)' },
    { id: 'branch_satellite', name: 'East Wing Polyclinic (EW-02)' },
  ];

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Brand & Active Clinic Tenant */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-cyan-700 flex items-center justify-center text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                ELOVIRA
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-100 text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-200">
                CMS
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate max-w-[180px] block">
              {activeTenant?.tenantName || 'Elovira Healthcare'}
            </span>
          </div>
        </div>

        {/* Vertical divider */}
        <div className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-slate-800" />

        {/* Branch Selector */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <Building2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
          <select
            value={activeBranchId || 'branch_main'}
            onChange={(e) => setActiveBranch(e.target.value)}
            className="bg-transparent font-medium border-none focus:outline-none focus:ring-0 cursor-pointer pr-4"
          >
            {clinicBranches.map((branch) => (
              <option key={branch.id} value={branch.id} className="dark:bg-slate-900">
                {branch.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: User Profile & Actions */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="h-9 w-9 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center relative transition-colors cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span className="h-2 w-2 rounded-full bg-cyan-600 absolute top-2 right-2 ring-2 ring-white dark:ring-slate-900" />
        </button>

        {/* User Card */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="hidden sm:block text-right">
            <span className="block text-xs font-semibold text-slate-900 dark:text-white">
              {user?.fullName || 'Clinical Staff'}
            </span>
            <div className="flex items-center justify-end gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Shield className="h-3 w-3 text-cyan-600" />
              <span>{activeTenant?.roles?.[0] || 'Clinician'}</span>
            </div>
          </div>

          <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 font-semibold text-xs border border-slate-200 dark:border-slate-700">
            {user?.firstName?.[0] || 'U'}
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            className="h-9 w-9 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
