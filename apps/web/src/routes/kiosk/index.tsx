/**
 * @file index.tsx
 * @description Public Self-Service Patient Check-In Kiosk (`/kiosk`) backed by `POST /public/queue/check-in`.
 * @module routes/kiosk/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Monitor, Printer, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/kiosk/")({
  component: SelfCheckInKioskPage,
});

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:3000";

interface KioskTicket {
  id: string;
  tokenNumber: string;
  branchId: string;
  roomNumber: string;
  status: string;
  checkInTime: string;
  estimatedWaitMinutes: number;
}

function SelfCheckInKioskPage() {
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [branchId, setBranchId] = useState("branch_main");
  const [mrnOrPhone, setMrnOrPhone] = useState("");
  const [priority, setPriority] = useState<"NORMAL" | "URGENT">("NORMAL");
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<KioskTicket | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/public/queue/branches`)
      .then((r) => r.json())
      .then((json: { data?: Array<{ id: string; name: string }> }) => {
        const list = Array.isArray(json.data) ? json.data : [];
        if (list.length > 0) {
          setBranches(list);
          setBranchId(list[0].id);
        }
      })
      .catch(() => undefined);
  }, []);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mrnOrPhone.trim()) {
      toast.error("Please enter your MRN or registered phone number");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/public/queue/check-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branchId, mrnOrPhone: mrnOrPhone.trim(), priority }),
      });
      const json = (await res.json()) as { data?: KioskTicket; message?: string };
      if (!res.ok || !json.data) {
        throw new Error(json.message || "Check-in failed");
      }
      setTicket(json.data);
      setMrnOrPhone("");
      toast.success(`Token ${json.data.tokenNumber} issued`);
    } catch (err) {
      toast.error((err as Error).message || "Unable to verify MRN or phone number");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Patient Self Check-In Kiosk
            </h1>
            <p className="text-xs text-slate-500">
              Enter your Medical Record Number (MRN) or phone number to receive a queue token
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="text-xs gap-1.5">
            <Link to={"/queue-display" as never}>
              <Monitor className="w-3.5 h-3.5" /> Lobby TV
            </Link>
          </Button>
        </div>

        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardContent className="p-6">
            {ticket ? (
              <div className="text-center space-y-4 py-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                  Your Queue Token
                </p>
                <div className="text-5xl font-black text-primary font-mono tracking-tight">
                  {ticket.tokenNumber}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                  <p>Area: <strong>{ticket.roomNumber}</strong></p>
                  <p>Estimated Wait: <strong>~{ticket.estimatedWaitMinutes} mins</strong></p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-3">
                  <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
                    <Printer className="w-4 h-4" /> Print Ticket
                  </Button>
                  <Button size="sm" onClick={() => setTicket(null)}>
                    Next Patient
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckIn} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Clinic Location</label>
                  <Select value={branchId} onValueChange={setBranchId}>
                    <SelectTrigger className="h-10 text-sm">
                      <SelectValue placeholder="Select clinic branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.length === 0 ? (
                        <SelectItem value="branch_main">Main Clinic</SelectItem>
                      ) : (
                        branches.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1.5">
                    MRN or Registered Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    value={mrnOrPhone}
                    onChange={(e) => setMrnOrPhone(e.target.value)}
                    placeholder="e.g. MRN-2026-0001 or +1555..."
                    className="h-11 text-sm"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1.5">Visit Urgency</label>
                  <Select value={priority} onValueChange={(v) => setPriority(v as "NORMAL" | "URGENT")}>
                    <SelectTrigger className="h-10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NORMAL">Standard Consultation / Follow-Up</SelectItem>
                      <SelectItem value="URGENT">Urgent Symptom Triage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" disabled={submitting} className="w-full h-11 bg-primary text-white text-sm font-semibold gap-2">
                  <Ticket className="w-4 h-4" />
                  {submitting ? "Checking In..." : "Issue Queue Token"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
