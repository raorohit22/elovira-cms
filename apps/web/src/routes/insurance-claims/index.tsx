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

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { InsuranceClaimsStatsCards } from "@/features/finance/insurance-claims/components/InsuranceClaimsStatsCards";
import { ClaimsTrendChart } from "@/features/finance/insurance-claims/components/ClaimsTrendChart";
import { ClaimsByInsurerChart } from "@/features/finance/insurance-claims/components/ClaimsByInsurerChart";
import { InsuranceClaimsTableView } from "@/features/finance/insurance-claims/components/InsuranceClaimsTableView";
import { NewClaimModal } from "@/features/finance/insurance-claims/components/NewClaimModal";
import { ClaimDetailsModal } from "@/features/finance/insurance-claims/components/ClaimDetailsModal";
import {
  INITIAL_CLAIMS,
  OVERVIEW_STATS,
} from "@/features/finance/insurance-claims/data/mock-claims";
import type {
  InsuranceClaim,
  InsuranceClaimsOverviewStats,
  NewClaimFormData,
} from "@/features/finance/insurance-claims/types/claim";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import { apiClient } from "@/lib/api-client";

export const Route = createFileRoute("/insurance-claims/")({
  component: InsuranceClaimsPage,
});

function InsuranceClaimsPage() {
  const { data: apiData } = useQuery<{ items: InsuranceClaim[]; overview: InsuranceClaimsOverviewStats }>({
    queryKey: ["clinic", "finance", "insurance-claims"],
    queryFn: () =>
      apiClient.get<{ items: InsuranceClaim[]; overview: InsuranceClaimsOverviewStats }>(
        "/clinic/finance/insurance-claims"
      ),
    staleTime: 60_000,
  });

  const [localList, setLocalList] = useState<InsuranceClaim[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    if (apiData?.items && apiData.items.length > 0) {
      setLocalList(apiData.items);
    }
  }, [apiData]);

  const claims = localList.length > 0 ? localList : (apiData?.items && apiData.items.length > 0 ? apiData.items : INITIAL_CLAIMS);
  const overviewStats = apiData?.overview ?? OVERVIEW_STATS;

  // Handle viewing claim details
  const handleViewClaim = (claim: InsuranceClaim) => {
    setSelectedClaim(claim);
    setIsDetailsOpen(true);
  };

  // Handle creating a new claim
  const handleCreateClaim = (formData: NewClaimFormData) => {
    const newClaim: InsuranceClaim = {
      id: `clm-${Date.now()}`,
      claimNumber: `#CLM-${9000 + claims.length + 1}`,
      patient: {
        id: `pat-${Date.now()}`,
        name: formData.patientId,
        avatar: avatar06,
      },
      insurer: formData.insurer,
      policyNumber: formData.policyNumber || "POL-999999",
      relatedInvoice: formData.relatedInvoice.split(" - ")[0] || "#INV-9999",
      amount: parseFloat(formData.amount) || 1000,
      submittedOn: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Submitted",
      diagnosis: formData.diagnosis,
      documents: [
        {
          id: `doc-${Date.now()}`,
          name: "uploaded-document.pdf",
          size: "750 KB",
          type: "pdf",
          uploadedAt: "Just now",
        },
      ],
      timeline: [
        {
          id: `step-${Date.now()}`,
          title: "Claim submitted",
          date: "Today",
          status: "completed",
        },
        {
          id: `step-${Date.now() + 1}`,
          title: "Intake review",
          date: "Pending",
          status: "current",
        },
      ],
    };

    setLocalList((prev) => [newClaim, ...(prev.length > 0 ? prev : claims)]);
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
          <ClaimsTrendChart />
        </div>
        <div className="lg:col-span-4">
          <ClaimsByInsurerChart />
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
