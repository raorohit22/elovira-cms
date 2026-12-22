/**
 * @fileoverview Section G (Laboratory & Diagnostics) & Section H (Patient Management) Widgets
 * @module features/dashboard-command/components/sections/DiagnosticsPatientsWidgets
 */

import type { UnifiedDiagnosticsSection, UnifiedPatientsSection } from '@elovira/contracts';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@elovira/ui';
import { AlertCircle, FlaskConical, ScanLine, ShieldAlert, UserPlus, Users } from 'lucide-react';
import { formatStatusText } from '@/lib/display-labels';
import { Link } from 'react-router';

export function DiagnosticsOverviewWidget({ data }: { data?: UnifiedDiagnosticsSection }) {
  const labCards = [
    { label: 'Pending Lab Orders', value: data?.pendingLabOrders ?? 0, icon: FlaskConical, tone: 'text-primary' },
    { label: 'Specimens Collected', value: data?.collectedSpecimens ?? 0, icon: FlaskConical, tone: 'text-sky-600' },
    { label: 'In Processing', value: data?.processingLabOrders ?? 0, icon: FlaskConical, tone: 'text-amber-600' },
    { label: 'Unverified Reports', value: data?.unverifiedReportsCount ?? 0, icon: AlertCircle, tone: 'text-rose-600' },
    { label: 'Completed Today', value: data?.completedLabToday ?? 0, icon: FlaskConical, tone: 'text-emerald-600' },
    { label: 'Radiology Pending', value: data?.pendingRadiologyOrders ?? 0, icon: ScanLine, tone: 'text-violet-600' },
  ];

  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <CardTitle className="text-sm font-bold">Laboratory & Radiology Diagnostics Overview</CardTitle>
          <p className="text-xs text-muted-foreground">
            {(data?.criticalLabResults ?? 0).toLocaleString()} critical lab flags ·{' '}
            {(data?.totalRadiologyOrders ?? 0).toLocaleString()} RIS/PACS imaging studies
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Link to="/clinical/lab-tests" className="font-semibold text-primary hover:underline">
            Lab Workbench
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/clinical/imaging-radiology" className="font-semibold text-primary hover:underline">
            RIS / PACS
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {labCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xs border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">{card.label}</span>
                  <Icon className={`h-4 w-4 ${card.tone}`} />
                </div>
                <p className="mt-1 text-lg font-bold">{card.value.toLocaleString()}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-xs border border-slate-200 dark:border-slate-800 overflow-hidden">
            <Table className="text-xs">
              <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b text-muted-foreground">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 py-2 h-auto font-semibold">Order #</TableHead>
                  <TableHead className="px-3 py-2 h-auto font-semibold">Patient</TableHead>
                  <TableHead className="px-3 py-2 h-auto font-semibold">Test</TableHead>
                  <TableHead className="px-3 py-2 h-auto font-semibold text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(data?.recentLabOrders ?? []).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                      No diagnostic lab orders in selected scope.
                    </TableCell>
                  </TableRow>
                ) : (
                  data?.recentLabOrders.slice(0, 6).map((ord) => (
                    <TableRow key={ord.id}>
                      <TableCell className="px-3 py-2 font-mono font-medium">{ord.orderNumber}</TableCell>
                      <TableCell className="px-3 py-2">{ord.patientName}</TableCell>
                      <TableCell className="px-3 py-2">{ord.testName}</TableCell>
                      <TableCell className="px-3 py-2 text-right">
                        <Badge variant="outline" className="rounded-xs text-[10px]">
                          {formatStatusText(ord.status)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="lg:col-span-4 rounded-xs border border-slate-200 p-3 dark:border-slate-800 space-y-2">
            <p className="text-xs font-semibold">Imaging Orders by Modality</p>
            {(data?.radiologyByModality ?? []).length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">No radiology orders logged.</p>
            ) : (
              <div className="space-y-2 pt-1">
                {data?.radiologyByModality.map((m) => (
                  <div key={m.modality} className="flex items-center justify-between text-xs">
                    <span className="font-medium">{m.modality}</span>
                    <Badge variant="outline" className="rounded-xs">{m.count}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PatientOverviewWidget({ data }: { data?: UnifiedPatientsSection }) {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <CardTitle className="text-sm font-bold">Patient Population & Demographics</CardTitle>
        <Link to="/clinic/patients" className="text-xs font-semibold text-primary hover:underline">
          Directory
        </Link>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Users className="h-3.5 w-3.5 text-primary" /> Total
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.totalPatients ?? 0).toLocaleString()}</p>
          </div>
          <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
            <span className="text-[11px] text-muted-foreground">Active Profiles</span>
            <p className="mt-1 text-lg font-bold">{(data?.activePatients ?? 0).toLocaleString()}</p>
          </div>
          <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <UserPlus className="h-3.5 w-3.5 text-emerald-600" /> New (Range)
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.newRegistrations ?? 0).toLocaleString()}</p>
          </div>
          <div className="rounded-xs border border-slate-200 p-2.5 dark:border-slate-800">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-600" /> Pending Consents
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.pendingConsents ?? 0).toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-slate-100 pt-3 dark:border-slate-800 text-xs">
          <div className="space-y-1.5">
            <p className="font-semibold text-muted-foreground">Gender Mix</p>
            <div className="flex flex-wrap gap-1.5">
              {(data?.genderBreakdown ?? []).map((g) => (
                <Badge key={g.gender} variant="outline" className="rounded-xs">
                  {g.gender}: {g.count}
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-muted-foreground">Age Distribution</p>
            <div className="flex flex-wrap gap-1.5">
              {(data?.ageBuckets ?? []).map((b) => (
                <Badge key={b.bucket} variant="outline" className="rounded-xs">
                  {b.bucket} yrs: {b.count}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
