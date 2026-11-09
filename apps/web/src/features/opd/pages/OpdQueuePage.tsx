import React from 'react';
import { Clock } from 'lucide-react';

export const OpdQueuePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Live Outpatient (OPD) Queue Board
          </h1>
          <p className="text-sm text-slate-500">
            Real-time token calling and patient status tracker.
          </p>
        </div>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <Clock className="h-12 w-12 text-teal-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Real-Time Token Calling Board (Wave 4)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Atomic daily tokens (`cln_queue_entries`) with acoustic audio alerts and status
          transitions will be delivered in Wave 4.
        </p>
      </div>
    </div>
  );
};
