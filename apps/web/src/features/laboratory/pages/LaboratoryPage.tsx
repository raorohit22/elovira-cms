import React from 'react';
import { FlaskConical } from 'lucide-react';

export const LaboratoryPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Laboratory Diagnostics
        </h1>
        <p className="text-sm text-slate-500">
          Diagnostic orders, specimen collection worklist, and technician result verification.
        </p>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <FlaskConical className="h-12 w-12 text-cyan-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Diagnostic Worklist & Report Builder (Wave 7)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Barcoded specimen collection, reference range validation, and pathologist sign-off
          delivered in Wave 7.
        </p>
      </div>
    </div>
  );
};
