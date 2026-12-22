/**
 * @file SmsGatewaysView.tsx
 * @description Live SMS & WhatsApp gateway management backed by `/notifications/omnichannel/gateways` and delivery logs.
 * @module features/settings/components/system/sms-gateways/SmsGatewaysView
 */

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send, Settings } from "lucide-react";
import { formatStatusText } from "@/lib/display-labels";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import { SmsGatewayConfigModal } from "./SmsGatewayConfigModal";

interface GatewayStatus {
  key: string;
  configured: boolean;
  enabled: boolean;
  summary: { fromNumber?: string; hasSecret?: boolean };
}

interface DeliveryLogItem {
  id: string;
  channel: string;
  provider: string;
  recipient: string;
  status: string;
  errorMessage?: string | null;
  createdAt: string;
}

const CHANNEL_CARDS = [
  { key: "sms", name: "Twilio Programmable SMS", description: "Patient appointment reminders and two-factor clinical alerts via Twilio SMS or Webhook." },
  { key: "whatsapp", name: "Twilio WhatsApp Business", description: "Verified WhatsApp Business API delivery (`whatsapp:+...`) for visit tokens & lab ready alerts." },
];

export const SmsGatewaysView: React.FC = () => {
  const qc = useQueryClient();
  const { data: gateways = [] } = useQuery<GatewayStatus[]>({
    queryKey: ["omnichannel", "gateways"],
    queryFn: () => apiClient.get("/notifications/omnichannel/gateways"),
  });
  const { data: logs = [] } = useQuery<DeliveryLogItem[]>({
    queryKey: ["omnichannel", "logs"],
    queryFn: () => apiClient.get("/notifications/omnichannel/logs?limit=15"),
  });

  const [configTarget, setConfigTarget] = useState<{ key: string; name: string } | null>(null);
  const [testPhone, setTestPhone] = useState("");
  const [testChannel, setTestChannel] = useState<"SMS" | "WHATSAPP">("SMS");
  const [sending, setSending] = useState(false);

  const handleTestSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPhone.trim()) return;
    setSending(true);
    try {
      await apiClient.post("/notifications/omnichannel/test-sms", { channel: testChannel, to: testPhone.trim() });
      toast.success(`Verification ${testChannel} dispatched`);
      qc.invalidateQueries({ queryKey: ["omnichannel", "logs"] });
    } catch (err) {
      toast.error((err as Error).message || `${testChannel} gateway is not configured or unreachable`);
      qc.invalidateQueries({ queryKey: ["omnichannel", "logs"] });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHANNEL_CARDS.map((card) => {
          const live = gateways.find((g) => g.key === card.key);
          const connected = Boolean(live?.configured);
          return (
            <Card key={card.key} className="rounded-xs shadow-none border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="outline" className={connected ? "border-emerald-300 text-emerald-700 bg-emerald-50 text-xs" : "text-slate-500 text-xs"}>
                    {connected ? "Configured" : "Not Configured"}
                  </Badge>
                </div>
                <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-1">{card.name}</p>
                <p className="text-xs text-slate-500">{card.description}</p>
              </CardContent>
              <CardFooter className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">
                  {live?.summary?.fromNumber ? `From: ${live.summary.fromNumber}` : "Encrypted Settings Store"}
                </span>
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={() => setConfigTarget(card)}>
                  <Settings className="w-3.5 h-3.5" /> Configure
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <form onSubmit={handleTestSend} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex flex-wrap items-center gap-3">
        <Input value={testPhone} onChange={(e) => setTestPhone(e.target.value)} placeholder="+15551234567" className="w-60 h-8 text-xs" />
        <Select value={testChannel} onValueChange={(value) => setTestChannel(value as "SMS" | "WHATSAPP")}>
          <SelectTrigger className="h-8 w-32 rounded-xs text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="SMS">SMS</SelectItem>
            <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" size="sm" disabled={sending} className="h-8 text-xs bg-primary text-white gap-1.5">
          <Send className="w-3.5 h-3.5" /> {sending ? "Sending..." : "Send Test Message"}
        </Button>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
          Recent Messaging Delivery Logs (PostgreSQL)
        </div>
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-2 h-auto">Channel</TableHead>
              <TableHead className="px-4 py-2 h-auto">Provider</TableHead>
              <TableHead className="px-4 py-2 h-auto">Recipient</TableHead>
              <TableHead className="px-4 py-2 h-auto">Status</TableHead>
              <TableHead className="px-4 py-2 h-auto">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.filter((l) => l.channel === "SMS" || l.channel === "WHATSAPP").map((l) => (
              <TableRow key={l.id}>
                <TableCell className="px-4 py-2 font-mono">{l.channel}</TableCell>
                <TableCell className="px-4 py-2">{l.provider}</TableCell>
                <TableCell className="px-4 py-2 font-mono">{l.recipient}</TableCell>
                <TableCell className="px-4 py-2">
                  <Badge variant="outline" className={l.status === "DELIVERED" ? "text-emerald-600" : "text-rose-600"}>{formatStatusText(l.status)}</Badge>
                </TableCell>
                <TableCell className="px-4 py-2 text-slate-500">{l.errorMessage || "Sent"}</TableCell>
              </TableRow>
            ))}
            {logs.filter((l) => l.channel === "SMS" || l.channel === "WHATSAPP").length === 0 && (
              <TableRow><TableCell colSpan={5} className="px-4 py-6 text-center text-slate-400">No SMS/WhatsApp dispatches recorded yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <SmsGatewayConfigModal
        isOpen={Boolean(configTarget)}
        onClose={() => setConfigTarget(null)}
        gatewayName={configTarget?.name ?? ""}
        channelKey={configTarget?.key ?? "sms"}
        onSaved={() => qc.invalidateQueries({ queryKey: ["omnichannel", "gateways"] })}
      />
    </div>
  );
};
