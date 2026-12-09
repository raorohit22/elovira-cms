/**
 * @file NurseHelpSupportView.tsx
 * @description Nurse help center, standard operating procedures, and clinical IT support matching nurses-help-support.html.
 *
 * @module features/nurse-portal/help/components/NurseHelpSupportView
 */

import React from "react";
import { HelpCircle, PhoneCall, Mail, BookOpen } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";

export const NurseHelpSupportView: React.FC = () => {
  const faqs = [
    {
      q: "How do I log urgent vitals for unassigned ICU patients?",
      a: "Navigate to Live Vitals or Heart Rate monitoring, click 'New Clinical Note' and assign the active bed code. Telemetry links automatically within 30 seconds.",
    },
    {
      q: "What should I do if a critical telemetry alert triggers incorrectly?",
      a: "Acknowledge the alert immediately to mute the auditory ward bell, check the patient sensor placement, and log a calibration check in Clinical Notes.",
    },
    {
      q: "How can I request co-signatures for controlled drug administration?",
      a: "When documenting narcotic or scheduled IV pushes in Medication Schedule, check 'Require Co-Sign'. The system alerts the charge nurse on duty.",
    },
    {
      q: "How do I print or export shift handover summaries?",
      a: "Click 'Export' on the Patients List or Clinical Notes views to download complete PDF reports formatted for shift changeover huddles.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        breadcrumb={[
          { title: "Dashboard", path: "/nurse-dashboard" },
          { title: "Help & Support" },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-foreground">Clinical IT Hotline</h4>
              <p className="text-[11px] text-muted-foreground m-0">Ext. 4040 &middot; 24/7 Ward Tech Desk</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-foreground">Nursing Operations</h4>
              <p className="text-[11px] text-muted-foreground m-0">nursing-admin@preclinic.com</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center flex-shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-foreground">Clinical SOP Guide</h4>
              <p className="text-[11px] text-muted-foreground m-0">Nursing Policy Manual v4.2</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-primary" />
            Frequently Asked Clinical Questions
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {faqs.map((faq, i) => (
            <div key={i} className="py-3 first:pt-0 last:pb-0">
              <h4 className="text-xs font-bold text-foreground mb-1">{faq.q}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed m-0">{faq.a}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
