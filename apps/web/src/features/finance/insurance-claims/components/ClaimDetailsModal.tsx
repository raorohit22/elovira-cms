/**
 * @file ClaimDetailsModal.tsx
 * @description Centered Dialog modal displaying comprehensive details of an insurance claim with standardized design tokens.
 *
 * Implements:
 * - Patient profile preview with avatar and active claim status badge
 * - Claim information ledger (Provider, Policy Number, Related Invoice, Claim Amount, Submitted Date, Diagnosis)
 * - Document attachment downloads list (PDF previews)
 * - Milestone audit timeline (Submission, verification, insurer approval/decision)
 * - Design tokens: rounded-xs and shadow-xs across modal container, badges, and action buttons
 *
 * @module features/finance/insurance-claims/components/ClaimDetailsModal
 */

import React from "react";
import {
  FileText,
  Download,
  Check,
  Clock,
  MessageSquare,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Badge,
  Button,
} from "@elovira/ui";
import type { InsuranceClaim, ClaimStatus } from "../types/claim";
import { formatStatusText } from "@/lib/display-labels";

export interface ClaimDetailsModalProps {
  claim: InsuranceClaim | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ClaimDetailsModal: React.FC<ClaimDetailsModalProps> = ({
  claim,
  open,
  onOpenChange,
}) => {
  if (!claim) return null;

  const getStatusBadge = (status: ClaimStatus) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-500 text-white";
      case "Under Review":
        return "bg-amber-500 text-white";
      case "Rejected":
        return "bg-rose-500 text-white";
      case "Submitted":
      default:
        return "bg-sky-500 text-white";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-2xl max-h-[90vh] p-0 flex flex-col overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Header */}
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-2.5">
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Claim Details
            </DialogTitle>
            <Badge
              variant="outline"
              className="text-xs font-semibold text-primary border-primary/30 bg-primary/10 rounded-xs"
            >
              {claim.claimNumber}
            </Badge>
          </div>
        </DialogHeader>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Patient Overview */}
          <div className="p-4 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            {claim.patient.avatar ? (
              <img
                src={claim.patient.avatar}
                alt={claim.patient.name}
                className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <span className="w-12 h-12 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0">
                {claim.patient.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || "")
                  .join("") || "PT"}
              </span>
            )}
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {claim.patient.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  className={`${getStatusBadge(claim.status)} text-[11px] font-medium px-2 py-0.5 border-0 rounded-xs`}
                >
                  {formatStatusText(claim.status)}
                </Badge>
                {claim.patient.email && (
                  <span className="text-xs text-slate-500">{claim.patient.email}</span>
                )}
              </div>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Claim Information */}
            <div>
              <div className="bg-slate-100 dark:bg-slate-800/60 py-2 px-3 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xs mb-3">
                Claim Information
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs px-1">
                <div className="flex flex-col gap-0.5">
                  <span className="text-slate-500 dark:text-slate-400">Insurance Provider</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{claim.insurer}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-slate-500 dark:text-slate-400">Policy Number</span>
                  <span className="font-semibold font-mono text-slate-900 dark:text-white">
                    {claim.policyNumber}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-slate-500 dark:text-slate-400">Related Invoice</span>
                  <span className="font-semibold text-primary">{claim.relatedInvoice}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-slate-500 dark:text-slate-400">Submitted On</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {claim.submittedOn}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Claim Amount</span>
                  <span className="font-bold text-slate-900 dark:text-white text-base">
                    ${claim.amount.toLocaleString()}
                  </span>
                </div>
                {claim.diagnosis && (
                  <div className="flex flex-col gap-0.5 sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">
                      Diagnosis / Treatment
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                      {claim.diagnosis}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Documents */}
            <div>
              <div className="bg-slate-100 dark:bg-slate-800/60 py-2 px-3 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xs mb-3">
                Supporting Documents
              </div>
              {(claim.documents || []).length === 0 ? (
                <p className="text-xs text-slate-500 px-1">
                  Claim packet submitted via electronic TPA interchange for invoice {claim.relatedInvoice}.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(claim.documents || []).map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-2.5 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/40 transition-colors shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xs bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white mb-0.5 truncate max-w-[160px]">
                            {doc.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{doc.size}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-primary rounded-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Claim Timeline */}
            <div>
              <div className="bg-slate-100 dark:bg-slate-800/60 py-2 px-3 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xs mb-3">
                Claim Timeline
              </div>
              <div className="space-y-3 px-1">
                {(claim.timeline && claim.timeline.length > 0
                  ? claim.timeline
                  : [
                      { id: "sub", title: "Claim submitted", date: claim.submittedOn, status: "completed" as const },
                      {
                        id: "rev",
                        title: claim.status === "Approved" ? "Adjudication approved" : claim.status === "Rejected" ? "Claim adjudicated (Rejected)" : "Insurer verification",
                        date: claim.status,
                        status: claim.status === "Submitted" || claim.status === "Under Review" ? ("current" as const) : ("completed" as const),
                      },
                    ]
                ).map((item) => (
                  <div key={item.id} className="flex items-start gap-2.5 text-xs">
                    {item.status === "completed" ? (
                      <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Clock className="w-3 h-3" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-row justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs h-8 gap-1.5 rounded-xs shadow-xs"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs h-8 gap-1.5 bg-white dark:bg-slate-800 rounded-xs shadow-xs"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Follow Up
          </Button>
          <Button
            type="button"
            size="sm"
            className="text-xs h-8 gap-1.5 bg-primary text-white rounded-xs shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
