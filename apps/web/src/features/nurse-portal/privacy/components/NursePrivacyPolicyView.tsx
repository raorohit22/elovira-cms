/**
 * @file NursePrivacyPolicyView.tsx
 * @description Nurse clinical privacy policy, HIPAA confidentiality & EHR compliance matching nurses-privacy-policy.html.
 *
 * @module features/nurse-portal/privacy/components/NursePrivacyPolicyView
 */

import React from "react";
import { ShieldCheck, Lock, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";

export const NursePrivacyPolicyView: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Privacy Policy & EHR Compliance"
        breadcrumb={[
          { title: "Dashboard", path: "/nurse-dashboard" },
          { title: "Privacy Policy" },
        ]}
      />

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Patient Health Information (PHI) & HIPAA Compliance
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4 text-xs text-muted-foreground leading-relaxed">
          <p>
            As a registered healthcare professional operating within the Elovira Clinical Telemetry and EHR Network, you are entrusted with Protected Health Information (PHI). Every vitals reading, clinical observation note, and medication administration log is strictly safeguarded under HIPAA and GDPR regulatory frameworks.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <h4 className="text-xs font-bold text-foreground mb-1 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-primary" />
                Workstation Session Auto-Lock
              </h4>
              <p className="m-0 text-[11px]">
                Workstation screens auto-lock after 3 minutes of inactivity to prevent unauthorized bedside access to open charts.
              </p>
            </div>
            <div className="p-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <h4 className="text-xs font-bold text-foreground mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Audit Trail Immutability
              </h4>
              <p className="m-0 text-[11px]">
                Every chart view, note edit, and vital timestamp is cryptographically hashed into an unalterable compliance audit log.
              </p>
            </div>
          </div>

          <h4 className="text-xs font-bold text-foreground pt-2">Nursing Code of Confidentiality</h4>
          <ul className="list-disc pl-4 space-y-1">
            <li>Never disclose patient diagnosis or vitals in public ward hallways or cafeterias.</li>
            <li>Ensure bedside monitor curtains are drawn during telemetry checks and medication rounds.</li>
            <li>Do not photograph diagnostic screens or patient charts on personal mobile devices.</li>
            <li>Report lost or malfunctioning smart badges immediately to the Ward IT Security officer.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
