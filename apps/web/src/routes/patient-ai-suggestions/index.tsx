/**
 * @file index.tsx
 * @description Patient AI Suggestions route matching patient-ai-suggestions.html.
 *
 * @module routes/patient-ai-suggestions/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PatientAiSuggestionsList } from "@/features/patient-portal/ai-assistant/components/PatientAiSuggestionsList";

export const Route = createFileRoute("/patient-ai-suggestions/")({
  component: PatientAiSuggestionsPage,
});

function PatientAiSuggestionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Suggestions"
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              Personalized for you
            </span>
            <Button
              asChild
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm bg-primary text-white shadow-xs"
            >
              <Link to="/patient-ai-assistant">
                <MessageSquare className="w-3.5 h-3.5 mr-1" />
                Ask a Question
              </Link>
            </Button>
          </div>
        }
      />
      <PatientAiSuggestionsList />
    </div>
  );
}
