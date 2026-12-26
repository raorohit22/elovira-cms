/**
 * @file index.tsx
 * @description Service Packages & Patient Entitlement Redemption workspace backed by `/clinic/packages`.
 * @module routes/clinic/packages/index
 */

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Plus, UserPlus } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import { CreatePackageModal } from "@/features/packages/CreatePackageModal";
import { apiClient } from "@/lib/api-client";
import { useServicePackages } from "@/lib/hooks/use-billing";
import { usePatients } from "@/lib/hooks/use-patients";
import { formatStatusText } from "@/lib/display-labels";

interface PackageEnrollmentRow {
  id: string;
  packageName: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  totalAmount: number;
  status: string;
  utilization: Array<{ itemCode: string; itemName: string; allocated: number; consumed: number }>;
}

function ServicePackagesPage() {
  const qc = useQueryClient();
  const { data: packages = [] } = useServicePackages();
  const { data: patients = [] } = usePatients();
  const { data: enrollments = [] } = useQuery<PackageEnrollmentRow[]>({
    queryKey: ["clinic-package-enrollments"],
    queryFn: () => apiClient.get("/clinic/packages/enrollments"),
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState("");

  const createPkg = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiClient.post("/clinic/packages", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-packages"] });
      toast.success("Service package created");
    },
  });

  const enrollPatient = useMutation({
    mutationFn: ({ pkgId, patId }: { pkgId: string; patId: string }) =>
      apiClient.post(`/clinic/packages/${pkgId}/enroll`, { patientId: patId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-package-enrollments"] });
      qc.invalidateQueries({ queryKey: ["billing"] });
      toast.success("Patient enrolled & package invoice generated");
    },
    onError: () => toast.error("Failed to enroll patient into package"),
  });

  const redeemUnit = useMutation({
    mutationFn: ({ enrollmentId, itemCode }: { enrollmentId: string; itemCode: string }) =>
      apiClient.post(`/clinic/packages/enrollments/${enrollmentId}/redeem`, { itemCode, quantity: 1 }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-package-enrollments"] });
      toast.success("Package session entitlement redeemed");
    },
  });

  const effectivePatientId = selectedPatientId || patients[0]?.id || "";

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Service Packages"
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Service Packages" }]}
        actions={
          <Button size="sm" onClick={() => setIsCreateOpen(true)} className="rounded-sm bg-primary text-white text-xs">
            <Plus className="w-3.5 h-3.5 mr-1.5" /> New Package
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-3 text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">Active Enrollment Patient:</span>
        <Select value={effectivePatientId} onValueChange={setSelectedPatientId}>
          <SelectTrigger className="w-72 h-8 text-xs">
            <SelectValue placeholder="Select patient for enrollment" />
          </SelectTrigger>
          <SelectContent>
            {patients.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.firstName} {p.lastName} ({p.mrn})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {packages.map((pkg) => (
          <div key={pkg.id} data-icon-trigger="true" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <AnimatedIcon name="health_checkup" size={22} />
                <div>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{pkg.name}</h4>
                  <span className="text-[11px] font-mono text-slate-400">{pkg.code} &bull; {pkg.validityDays}d</span>
                </div>
              </div>
              <Badge variant="outline" className="text-[11px]">{formatStatusText(pkg.status)}</Badge>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <p className="font-bold text-base text-slate-900 dark:text-white">${Number(pkg.finalPrice).toFixed(2)}</p>
              <p className="text-[11px] text-slate-400">
                Includes {pkg.inclusions.map((i) => `${i.quantity}x ${i.itemName}`).join(", ") || "Bundle Services"}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={!effectivePatientId || enrollPatient.isPending}
              onClick={() => enrollPatient.mutate({ pkgId: pkg.id, patId: effectivePatientId })}
              className="w-full h-8 text-xs gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" /> Enroll Selected Patient
            </Button>
          </div>
        ))}
        {packages.length === 0 && (
          <div className="col-span-full py-10 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm">
            No service packages created yet. Click &quot;New Package&quot; to publish a clinical wellness plan.
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Active Patient Enrollments &amp; Session Utilization ({enrollments.length})
        </h4>
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <TableRow className="hover:bg-transparent">
              <TableHead className="py-2 px-3 h-auto">Patient</TableHead>
              <TableHead className="py-2 px-3 h-auto">Package</TableHead>
              <TableHead className="py-2 px-3 h-auto">Total Billed</TableHead>
              <TableHead className="py-2 px-3 h-auto">Entitlements</TableHead>
              <TableHead className="py-2 px-3 h-auto text-right">Redeem</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {enrollments.map((enr) => {
              const firstItem = enr.utilization[0];
              const canRedeem = firstItem && firstItem.consumed < firstItem.allocated;
              return (
                <TableRow key={enr.id}>
                  <TableCell className="py-2.5 px-3 font-medium">{enr.patientName} ({enr.patientMrn})</TableCell>
                  <TableCell className="py-2.5 px-3">{enr.packageName}</TableCell>
                  <TableCell className="py-2.5 px-3 font-mono">${Number(enr.totalAmount).toFixed(2)}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    {firstItem ? `${firstItem.consumed}/${firstItem.allocated} ${firstItem.itemName}` : "-"}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!canRedeem || redeemUnit.isPending}
                      onClick={() => firstItem && redeemUnit.mutate({ enrollmentId: enr.id, itemCode: firstItem.itemCode })}
                      className="h-7 text-[11px] gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> {canRedeem ? "Redeem 1 Session" : formatStatusText(enr.status)}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <CreatePackageModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await createPkg.mutateAsync(payload);
        }}
      />
    </div>
  );
}

export default ServicePackagesPage;
