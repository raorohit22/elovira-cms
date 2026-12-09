/**
 * @file index.tsx
 * @description Insurance Claims route orchestrator matching insurance-claims.html.
 *
 * Implements:
 * - Enterprise PageHeader with "Total Claims" badge, Export dropdown, and "+ New Claim" action
 * - 4-column overview metrics (Submitted, Under Review, Approved, Rejected)
 * - Apache ECharts analytics grid: 6-Month Claims Trend bar chart & Claims by Insurer donut chart
 * - TanStack data table with live filters by status & insurer, and quick search
 * - Live PostgreSQL TanStack Query integration with graceful fallback
 * - Slide-over modals for claim submission and full claim details
 *
 * @module routes/insurance-claims/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { InsuranceClaimsStatsCards } from "@/features/finance/insurance-claims/components/InsuranceClaimsStatsCards";
import { ClaimsTrendChart } from "@/features/finance/insurance-claims/components/ClaimsTrendChart";
import { ClaimsByInsurerChart } from "@/features/finance/insurance-claims/components/ClaimsByInsurerChart";
import { InsuranceClaimsTableView } from "@/features/finance/insurance-claims/components/InsuranceClaimsTableView";
import { NewClaimModal } from "@/features/finance/insurance-claims/components/NewClaimModal";
import { ClaimDetailsModal } from "@/features/finance/insurance-claims/components/ClaimDetailsModal";
import type {
  InsuranceClaim,
  InsuranceClaimsOverviewStats,
  NewClaimFormData,
} from "@/features/finance/insurance-claims/types/claim";
import { useInsuranceClaimMutations, useInsuranceClaims } from "@/lib/hooks/use-finance";
import { usePatients } from "@/lib/hooks/use-patients";

const EMPTY_OVERVIEW: InsuranceClaimsOverviewStats = {
  submitted: 0,
  underReview: 0,
  approved: 0,
  rejected: 0,
  total: 0,
};

function InsuranceClaimsPage() {
  const { data: apiData } = useInsuranceClaims();
  const { createClaim } = useInsuranceClaimMutations();
  const { data: patients = [] } = usePatients(1, 100);

  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const claims: InsuranceClaim[] = apiData?.items ?? [];
  const overviewStats: InsuranceClaimsOverviewStats = apiData?.overview ?? EMPTY_OVERVIEW;

  const handleViewClaim = (claim: InsuranceClaim) => {
    setSelectedClaim(claim);
    setIsDetailsOpen(true);
  };

  const handleCreateClaim = async (formData: NewClaimFormData) => {
    const matchedPatient = patients.find((p) => p.id === formData.patientId);
    try {
      await createClaim.mutateAsync({
        patientId: formData.patientId || undefined,
        patientName: matchedPatient
          ? `${matchedPatient.firstName} ${matchedPatient.lastName}`.trim()
          : undefined,
        relatedInvoiceId: formData.relatedInvoice || undefined,
        insurer: formData.insurer,
        policyNumber: formData.policyNumber,
        amount: parseFloat(formData.amount) || 0,
        diagnosis: formData.diagnosis,
      });
      toast.success("Insurance claim submitted");
    } catch {
      toast.error("Failed to submit insurance claim");
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Insurance Claims" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsNewClaimOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Claim
          </Button>
        }
      />

      {/* Metrics Stat Cards */}
      <InsuranceClaimsStatsCards stats={overviewStats} />

      {/* Apache ECharts Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <ClaimsTrendChart claims={claims} />
        </div>
        <div className="lg:col-span-4">
          <ClaimsByInsurerChart claims={claims} />
        </div>
      </div>

      {/* Claims Data Table */}
      <InsuranceClaimsTableView
        claims={claims}
        onViewClaim={handleViewClaim}
      />

      {/* Modals & Slide-overs */}
      <NewClaimModal
        open={isNewClaimOpen}
        onOpenChange={setIsNewClaimOpen}
        onSubmit={handleCreateClaim}
      />

      <ClaimDetailsModal
        claim={selectedClaim}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </div>
  );
}

export default InsuranceClaimsPage;
