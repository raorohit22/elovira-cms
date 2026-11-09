import React from 'react';
import { Pill } from 'lucide-react';

export const PharmacyPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Pharmacy & Dispensary Queue
        </h1>
        <p className="text-sm text-slate-500">
          Electronic prescription dispensing, inventory batches, and formulary control.
        </p>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <Pill className="h-12 w-12 text-purple-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Dispensary & Inventory Management (Wave 6)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Prescription dispensing verification and batch deduction engine will be delivered in Wave
          6.
        </p>
      </div>
    </div>
  );
};
