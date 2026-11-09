import React from 'react';
import { Stethoscope } from 'lucide-react';

export const ClinicalDeskPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Doctor Consultation Workspace
          </h1>
          <p className="text-sm text-slate-500">
            SOAP clinical notes, vitals entry, and ICD-10 electronic diagnoses.
          </p>
        </div>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <Stethoscope className="h-12 w-12 text-cyan-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Clinical Desk (Wave 5)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Full 3-column doctor consultation pad with vitals graphing and ICD-10 diagnosis picker
          scheduled for Wave 5.
        </p>
      </div>
    </div>
  );
};
