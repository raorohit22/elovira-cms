/**
 * @file ReceptionistGenerateTokenForm.tsx
 * @description Queue token issuance form matching receptionist-queue-generate-token.html.
 *
 * @module features/receptionist-portal/queue/components/ReceptionistGenerateTokenForm
 */

import React, { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Ticket } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistGenerateTokenForm: React.FC = () => {
  const navigate = useNavigate();
  const [patient, setPatient] = useState("Alberto Ripley");
  const [department, setDepartment] = useState("General Medicine");
  const [doctor, setDoctor] = useState("Dr. Mick Thompson");
  const [priority, setPriority] = useState<"Normal" | "Urgent">("Normal");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Token T-018 generated successfully for ${patient}!`);
    navigate({ to: "/receptionist-queue-live" });
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon-xs"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Link to="/receptionist-queue-live">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Generate Token</h1>
            <p className="text-xs text-muted-foreground">
              Issue an in-person clinic waiting queue token
            </p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">
                Next Available Token ID
              </label>
              <div className="flex items-center gap-2">
                <Input
                  value="T-018"
                  disabled
                  className="h-8 text-xs font-bold rounded-xs bg-slate-50 dark:bg-slate-900 w-32"
                />
                <span className="text-xs text-muted-foreground">Auto-assigned</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Patient <span className="text-destructive">*</span>
                </label>
                <Select value={patient} onValueChange={setPatient}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Alberto Ripley">Alberto Ripley</SelectItem>
                    <SelectItem value="Susan Babin">Susan Babin</SelectItem>
                    <SelectItem value="Carol Lam">Carol Lam</SelectItem>
                    <SelectItem value="Ezra Belcher">Ezra Belcher</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Department <span className="text-destructive">*</span>
                </label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General Medicine">General Medicine</SelectItem>
                    <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                    <SelectItem value="Cardiology">Cardiology</SelectItem>
                    <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Doctor / Counter <span className="text-destructive">*</span>
                </label>
                <Select value={doctor} onValueChange={setDoctor}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Dr. Mick Thompson">Dr. Mick Thompson</SelectItem>
                    <SelectItem value="Dr. Sarah Johnson">Dr. Sarah Johnson</SelectItem>
                    <SelectItem value="Dr. Emily Carter">Dr. Emily Carter</SelectItem>
                    <SelectItem value="Dr. David Lee">Dr. David Lee</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Priority
                </label>
                <Select
                  value={priority}
                  onValueChange={(val) => setPriority(val as "Normal" | "Urgent")}
                >
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Urgent">Urgent / Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-xs"
              >
                <Link to="/receptionist-queue-live">Cancel</Link>
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
              >
                <Ticket className="h-3.5 w-3.5 mr-1" />
                Print & Issue Token
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
