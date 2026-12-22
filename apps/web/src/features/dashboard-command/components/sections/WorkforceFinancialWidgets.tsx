/**
 * @fileoverview Section D (Staff & Workforce) & Section E (Financial Overview) Widgets
 * @module features/dashboard-command/components/sections/WorkforceFinancialWidgets
 */

import type { UnifiedFinancialSection, UnifiedWorkforceSection } from '@elovira/contracts';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@elovira/ui';
import { Briefcase, CreditCard, DollarSign, TrendingDown, UserCheck, Users } from 'lucide-react';
import { Link } from 'react-router';
import { formatPaymentMethodLabel } from '@/lib/display-labels';

export function WorkforceOverviewWidget({ data }: { data?: UnifiedWorkforceSection }) {
  const stats = [
    { label: 'Active Staff', value: data?.totalStaff ?? 0, icon: Users },
    { label: 'Practitioners', value: data?.activeDoctors ?? 0, icon: Briefcase },
    { label: 'Nursing Staff', value: data?.activeNurses ?? 0, icon: UserCheck },
    { label: 'Present Today', value: data?.attendancePresentToday ?? 0, icon: UserCheck },
    { label: 'Late Check-ins', value: data?.attendanceLateToday ?? 0, icon: Briefcase },
    { label: 'Pending Leaves', value: data?.pendingLeaveRequests ?? 0, icon: Users },
  ];

  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <CardTitle className="text-sm font-bold">Workforce, Attendance & Department Coverage</CardTitle>
          <p className="text-xs text-muted-foreground">
            {(data?.onLeaveCount ?? 0).toLocaleString()} staff on approved leave today ·{' '}
            {(data?.attendanceAbsentToday ?? 0).toLocaleString()} absent
          </p>
        </div>
        <Link to="/hrm/staffs" className="text-xs font-semibold text-primary hover:underline">
          Manage Workforce
        </Link>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {stats.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.label}
                className="rounded-xs border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">{st.label}</span>
                  <Icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <p className="mt-1 text-lg font-bold">{st.value.toLocaleString()}</p>
              </div>
            );
          })}
        </div>

        {(data?.departmentHeadcount?.length ?? 0) > 0 && (
          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Department Headcount Breakdown
            </p>
            <div className="flex flex-wrap gap-2">
              {data?.departmentHeadcount.map((dept) => (
                <Badge key={dept.departmentId} variant="outline" className="rounded-xs text-xs">
                  {dept.departmentName}: {dept.staffCount}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function FinancialOverviewWidget({ data }: { data?: UnifiedFinancialSection }) {
  const money = (v: number | undefined) =>
    `$${(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const kpis = [
    { label: 'Gross Revenue', value: money(data?.grossRevenue), icon: DollarSign, tone: 'text-emerald-600' },
    { label: 'Net Revenue', value: money(data?.netRevenue), icon: DollarSign, tone: 'text-primary' },
    { label: 'Outstanding Arrears', value: money(data?.unpaidInvoicesAmount), icon: CreditCard, tone: 'text-amber-600' },
    { label: 'Refunds Issued', value: money(data?.refundsTotal), icon: TrendingDown, tone: 'text-rose-600' },
    { label: 'Operational Expenses', value: money(data?.totalExpenses), icon: TrendingDown, tone: 'text-slate-600' },
  ];

  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <CardTitle className="text-sm font-bold">Financial Overview & Billing Health</CardTitle>
          <p className="text-xs text-muted-foreground">
            {(data?.paidInvoicesCount ?? 0).toLocaleString()} paid invoices ·{' '}
            {(data?.unpaidInvoicesCount ?? 0).toLocaleString()} awaiting settlement
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Link to="/invoices" className="font-semibold text-primary hover:underline">
            All Invoices
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/income" className="font-semibold text-primary hover:underline">
            Finance Ledger
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xs border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">{item.label}</span>
                  <Icon className={`h-4 w-4 ${item.tone}`} />
                </div>
                <p className="mt-1 text-base font-bold font-mono">{item.value}</p>
              </div>
            );
          })}
        </div>

        {(data?.paymentMethods?.length ?? 0) > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <span className="text-xs font-medium text-muted-foreground">Collection Channels:</span>
            {data?.paymentMethods.map((m) => (
              <Badge key={m.method} variant="outline" className="rounded-xs text-xs font-mono">
                {formatPaymentMethodLabel(m.method)}: {money(m.amount)} ({m.count})
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
