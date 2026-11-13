/**
 * @file SmsGatewaysView.tsx
 * @description SMS gateway providers card grid view matching sms-gateways-settings.html.
 * Shows provider cards with connection status, configure modals, and enable/disable toggles.
 *
 * @module features/settings/components/system/sms-gateways/SmsGatewaysView
 */

import React, { useState } from "react";
import { MessageSquare, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { SmsGatewayConfigModal } from "./SmsGatewayConfigModal";
import { INITIAL_SMS_GATEWAYS } from "../../../data/mock-settings-data";
import type { SmsGatewayItem } from "../../../types/settings";

export const SmsGatewaysView: React.FC = () => {
  const [gateways, setGateways] = useState<SmsGatewayItem[]>(INITIAL_SMS_GATEWAYS);

  // Modal state for gateway configuration
  const [configGateway, setConfigGateway] = useState<SmsGatewayItem | null>(null);

  // Delete confirmation state
  const [deletingGateway, setDeletingGateway] = useState<SmsGatewayItem | null>(null);

  /** Toggle gateway enabled/disabled status */
  const handleToggle = (id: string, checked: boolean) => {
    setGateways((prev) =>
      prev.map((g) => (g.id === id ? { ...g, isEnabled: checked } : g))
    );
  };

  /** Confirm gateway deletion */
  const handleConfirmDelete = () => {
    if (deletingGateway) {
      setGateways((prev) => prev.filter((g) => g.id !== deletingGateway.id));
      setDeletingGateway(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Gateway provider cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gateways.map((gateway) => {
          const isConnected = gateway.connectionStatus === "Connected";
          return (
            <Card key={gateway.id} className="rounded-xs shadow-none border">
              <CardContent className="p-4">
                {/* Header with icon and connection badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      isConnected
                        ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs px-2 py-0.5 rounded-xs"
                        : "border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 text-xs px-2 py-0.5 rounded-xs"
                    }
                  >
                    {gateway.connectionStatus}
                  </Badge>
                </div>
                {/* Gateway title and description */}
                <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-1">
                  {gateway.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {gateway.description}
                </p>
              </CardContent>
              <CardFooter className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                    onClick={() => setDeletingGateway(gateway)}
                    aria-label={`Delete ${gateway.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                    onClick={() => setConfigGateway(gateway)}
                    aria-label={`Configure ${gateway.name}`}
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                  </Button>
                </div>
                {/* Enable/disable toggle */}
                <Switch
                  checked={gateway.isEnabled}
                  onCheckedChange={(checked) => handleToggle(gateway.id, checked)}
                  aria-label={`Toggle ${gateway.name}`}
                />
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Gateway configuration modal */}
      <SmsGatewayConfigModal
        isOpen={Boolean(configGateway)}
        onClose={() => setConfigGateway(null)}
        gatewayName={configGateway?.name ?? ""}
      />

      {/* Delete confirmation modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingGateway)}
        onClose={() => setDeletingGateway(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this SMS gateway?"
      />
    </div>
  );
};
