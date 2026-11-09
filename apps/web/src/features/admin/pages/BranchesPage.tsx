import React from 'react';
import { Building, Plus } from 'lucide-react';

export const BranchesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Clinic Branches & Polyclinic Locations
          </h1>
          <p className="text-sm text-slate-500">
            Configure multi-location clinic facilities and contact parameters.
          </p>
        </div>
        <button className="px-4 py-2 rounded-xl bg-cyan-700 text-white text-xs font-semibold hover:bg-cyan-800 flex items-center gap-1.5 shadow-xs cursor-pointer">
          <Plus className="h-3.5 w-3.5" /> Add Branch
        </button>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <Building className="h-12 w-12 text-cyan-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Branch Administration (Wave 2)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Branch metadata, operation hours, and clinic location routing scheduled for Wave 2.
        </p>
      </div>
    </div>
  );
};
