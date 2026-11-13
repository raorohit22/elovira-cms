/**
 * @file PatientAiSuggestionsList.tsx
 * @description Personalized health recommendations with priority flags and quick actions matching patient-ai-suggestions.html.
 *
 * @module features/patient-portal/ai-assistant/components/PatientAiSuggestionsList
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Heart,
  Pill,
  Activity,
  FileCheck,
  Droplets,
  Moon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { PatientNewAppointmentModal } from "@/features/patient-dashboard/components/PatientNewAppointmentModal";

interface SuggestionCard {
  id: string;
  title: string;
  description: string;
  tag: string;
  tagType: "danger" | "warning" | "info" | "primary" | "success";
  icon: any;
  primaryAction: { label: string; link?: string; onClick?: () => void };
}

export const PatientAiSuggestionsList: React.FC = () => {
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);

  const initialSuggestions: SuggestionCard[] = [
    {
      id: "sug-1",
      title: "Blood Pressure Trending Up",
      description:
        "Your systolic BP has increased over the last 5 readings (averaging 132 mmHg). Consider reducing sodium intake and scheduling a follow-up consultation.",
      tag: "High Priority",
      tagType: "danger",
      icon: Heart,
      primaryAction: {
        label: "Book Follow-up",
        onClick: () => setAppointmentModalOpen(true),
      },
    },
    {
      id: "sug-2",
      title: "Medication Refill Due Soon",
      description:
        "Your Amlodipine 5mg prescription runs out in 4 days. Request an electronic refill to avoid missing your daily doses.",
      tag: "Refill Reminder",
      tagType: "warning",
      icon: Pill,
      primaryAction: {
        label: "Request Refill",
        link: "/patient-prescriptions",
      },
    },
    {
      id: "sug-3",
      title: "Increase Daily Activity",
      description:
        "Your recent weight and resting pulse trend suggests adding 20-30 minutes of moderate aerobic exercise, 4 days a week.",
      tag: "Lifestyle",
      tagType: "info",
      icon: Activity,
      primaryAction: {
        label: "View Vitals",
        link: "/patient-vitals-dashboard",
      },
    },
    {
      id: "sug-4",
      title: "Annual Lipid Panel Due",
      description:
        "It has been 12 months since your last fasting cholesterol check. Dr. Mick Thompson recommends regular annual screenings.",
      tag: "Preventive Care",
      tagType: "primary",
      icon: FileCheck,
      primaryAction: {
        label: "View Reports",
        link: "/patient-health-reports",
      },
    },
    {
      id: "sug-5",
      title: "Daily Hydration Target",
      description:
        "You logged 4 cups of water yesterday. Adequate hydration helps maintain optimal blood pressure and kidney filtration.",
      tag: "Wellness",
      tagType: "success",
      icon: Droplets,
      primaryAction: {
        label: "Log Hydration",
        onClick: () => toast.success("Hydration intake +2 cups recorded!"),
      },
    },
    {
      id: "sug-6",
      title: "Restful Sleep Consistency",
      description:
        "Consistent 7-8 hour sleep windows correlate with lower morning systolic pressure. Aim for bedtime before 10:30 PM.",
      tag: "Sleep Hygiene",
      tagType: "info",
      icon: Moon,
      primaryAction: {
        label: "Sleep Routine Tips",
        onClick: () => toast.info("Check your care plan for sleep hygiene best practices."),
      },
    },
  ];

  const handleDismiss = (id: string) => {
    setDismissed((prev) => [...prev, id]);
    toast.info("Suggestion dismissed");
  };

  const getTagBadge = (tag: string, type: SuggestionCard["tagType"]) => {
    switch (type) {
      case "danger":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            {tag}
          </span>
        );
      case "warning":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            {tag}
          </span>
        );
      case "info":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            {tag}
          </span>
        );
      case "primary":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
            {tag}
          </span>
        );
      case "success":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            {tag}
          </span>
        );
      default:
        return null;
    }
  };

  const visibleSuggestions = initialSuggestions.filter((s) => !dismissed.includes(s.id));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleSuggestions.map((item) => {
          const IconComponent = item.icon;
          return (
            <div
              key={item.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 text-primary flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5 text-primary" />
                  </div>
                  {getTagBadge(item.tag, item.tagType)}
                </div>

                <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  {item.title}
                </h6>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {item.primaryAction.link ? (
                  <Button
                    asChild
                    size="sm"
                    className="flex-1 h-7 text-xs rounded-xs bg-primary text-white font-medium"
                  >
                    <Link to={item.primaryAction.link as any}>
                      {item.primaryAction.label}
                    </Link>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={item.primaryAction.onClick}
                    className="flex-1 h-7 text-xs rounded-xs bg-primary text-white font-medium"
                  >
                    {item.primaryAction.label}
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDismiss(item.id)}
                  className="h-7 px-2.5 text-xs rounded-xs border-slate-200 dark:border-slate-700 text-slate-500"
                >
                  <X className="w-3 h-3 mr-1" /> Dismiss
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <PatientNewAppointmentModal
        open={appointmentModalOpen}
        onOpenChange={setAppointmentModalOpen}
      />
    </div>
  );
};
