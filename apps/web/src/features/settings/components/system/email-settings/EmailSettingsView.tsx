/**
 * @file EmailSettingsView.tsx
 * @description Live Email Transport settings (SMTP / SendGrid) wired to PostgreSQL settings & Mailpit verification.
 * @module features/settings/components/system/email-settings/EmailSettingsView
 */

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Send, Settings } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";
import { EmailProviderModal } from "./EmailProviderModal";
import { TestMailModal } from "./TestMailModal";

interface GatewayStatus {
  key: string;
  configured: boolean;
  summary: { host?: string; port?: string | number; fromEmail?: string };
}

const PROVIDER_CARDS: Array<{ key: "smtp" | "send-grid"; name: string; description: string }> = [
  { key: "smtp", name: "SMTP / Local Mailpit Relay", description: "Standard TLS/STARTTLS SMTP server (defaults to Mailpit on port 1025 in dev)." },
  { key: "send-grid", name: "SendGrid Transactional API", description: "High-throughput authenticated REST email transport via SendGrid v3." },
];

export const EmailSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const { data: gateways = [] } = useQuery<GatewayStatus[]>({
    queryKey: ["omnichannel", "gateways"],
    queryFn: () => apiClient.get("/notifications/omnichannel/gateways"),
  });

  const [configTarget, setConfigTarget] = useState<{ key: "smtp" | "send-grid"; name: string } | null>(null);
  const [isTestMailOpen, setIsTestMailOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <Button size="sm" onClick={() => setIsTestMailOpen(true)} className="text-xs h-8 px-3 rounded-sm bg-primary text-white gap-1.5">
          <Send className="w-3.5 h-3.5" /> Send Test Mail
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PROVIDER_CARDS.map((card) => {
          const live = gateways.find((g) => g.key === card.key);
          const connected = Boolean(live?.configured);
          return (
            <Card key={card.key} className="rounded-xs shadow-none border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="outline" className={connected ? "border-emerald-300 text-emerald-700 bg-emerald-50 text-xs" : "text-slate-500 text-xs"}>
                    {connected ? "Configured" : "Not Configured"}
                  </Badge>
                </div>
                <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-1">{card.name}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{card.description}</p>
              </CardContent>
              <CardFooter className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">
                  {live?.summary?.host ? `${live.summary.host}:${live.summary.port}` : live?.summary?.fromEmail || "Encrypted Settings Store"}
                </span>
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={() => setConfigTarget(card)}>
                  <Settings className="w-3.5 h-3.5" /> Configure
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <EmailProviderModal
        isOpen={Boolean(configTarget)}
        onClose={() => setConfigTarget(null)}
        providerName={configTarget?.name ?? ""}
        providerType={configTarget?.key ?? "smtp"}
        onSaved={() => qc.invalidateQueries({ queryKey: ["omnichannel", "gateways"] })}
      />
      <TestMailModal isOpen={isTestMailOpen} onClose={() => setIsTestMailOpen(false)} />
    </div>
  );
};
