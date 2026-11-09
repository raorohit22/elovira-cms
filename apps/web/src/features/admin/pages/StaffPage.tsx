import React from 'react';
import { UserCog, Plus } from 'lucide-react';

export const StaffPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Clinical Staff & RBAC Permissions
          </h1>
          <p className="text-sm text-slate-500">
            Invite clinicians, specialists, nurses, and assign departmental roles.
          </p>
        </div>
        <button className="px-4 py-2 rounded-xl bg-cyan-700 text-white text-xs font-semibold hover:bg-cyan-800 flex items-center gap-1.5 shadow-xs cursor-pointer">
          <Plus className="h-3.5 w-3.5" /> Invite Staff
        </button>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <UserCog className="h-12 w-12 text-cyan-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Staff Directory & Role Manager (Wave 2)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Staff invitation flow and role assignment connecting to `/api/v1/users` scheduled for Wave
          2.
        </p>
      </div>
    </div>
  );
};
