import React from 'react';
import { Receipt } from 'lucide-react';

export const BillingPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Billing & Cashier Point-of-Sale (POS)
        </h1>
        <p className="text-sm text-slate-500">
          Invoicing, tariff rate cards, payments, and cashier shift management.
        </p>
      </div>

      <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
        <Receipt className="h-12 w-12 text-emerald-600/60 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Submittable Financial Ledger & POS (Wave 8)
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Frappe-style `doc_status` ledger, multi-mode payment collection, and print receipts
          arriving in Wave 8.
        </p>
      </div>
    </div>
  );
};
