import React from 'react';
import { Users, Plus, Download } from 'lucide-react';

export const PatientsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Patients Master Directory
          </h1>
          <p className="text-sm text-slate-500">
            Outpatient patient demographics, Medical Record Numbers (MRN), and contact histories.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button className="px-4 py-2 rounded-xl bg-cyan-700 text-white text-xs font-semibold hover:bg-cyan-800 flex items-center gap-1.5 shadow-xs cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Register Patient
          </button>
        </div>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <Users className="h-12 w-12 text-cyan-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Patient Directory Ready for Wave 3 Integration
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          The backend schema (`cln_patients`) and Zod contracts are baselined. Virtualized data grid
          table will be wired in Wave 3.
        </p>
      </div>
    </div>
  );
};
