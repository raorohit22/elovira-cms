/**
 * @file index.tsx
 * @description Patient AI Assistant route matching patient-ai-assistant.html.
 *
 * @module routes/patient-ai-assistant/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { Lightbulb } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PatientAiAssistantChat } from "@/features/patient-portal/ai-assistant/components/PatientAiAssistantChat";

export const Route = createFileRoute("/patient-ai-assistant/")({
  component: PatientAiAssistantPage,
});

function PatientAiAssistantPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ask Health Questions"
        actions={
          <Button
            asChild
            variant="outline"
            className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
          >
            <Link to="/patient-ai-suggestions">
              <Lightbulb className="w-3.5 h-3.5 mr-1" />
              View Suggestions
            </Link>
          </Button>
        }
      />
      <PatientAiAssistantChat />
    </div>
  );
}
