/**
 * @file index.tsx
 * @description Enterprise IAM Simulator, Break-Glass Compliance, ABAC/ReBAC Policies & Audit Console.
 *
 * @module routes/iam/simulator
 */

import { useState } from "react";
import { Link } from "react-router";
import {
  Button,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@elovira/ui";
import { ArrowLeft, Shield } from "lucide-react";
import { AccessSimulatorPanel } from "@/features/administration/iam-console/components/AccessSimulatorPanel";
import { BreakGlassReviewPanel } from "@/features/administration/iam-console/components/BreakGlassReviewPanel";
import { AbacRebacPoliciesPanel } from "@/features/administration/iam-console/components/AbacRebacPoliciesPanel";
import { IamAuditLogsPanel } from "@/features/administration/iam-console/components/IamAuditLogsPanel";

export default function IamSimulatorPage() {
  const [tab, setTab] = useState("simulator");

  return (
    <div className="flex flex-col flex-1 w-full bg-slate-50/40 dark:bg-slate-950/20 min-h-full">
      <div className="px-4 md:px-6 pt-4 pb-6 space-y-5 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <Link to="/roles-and-permissions" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary">
              <ArrowLeft className="w-3.5 h-3.5" /> Roles & Governance
            </Link>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              IAM Access Simulator & Compliance Console
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="h-8 text-xs rounded-xs">
              <Link to="/permissions">Permission Matrix</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="h-8 text-xs rounded-xs">
              <Link to="/users">Users & Access</Link>
            </Button>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-4">
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-9 text-xs max-w-2xl">
            <TabsTrigger value="simulator" className="text-xs">Access Simulator</TabsTrigger>
            <TabsTrigger value="break-glass" className="text-xs">Break-Glass Audits</TabsTrigger>
            <TabsTrigger value="policies" className="text-xs">ABAC & ReBAC</TabsTrigger>
            <TabsTrigger value="logs" className="text-xs">Decision Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="simulator"><AccessSimulatorPanel /></TabsContent>
          <TabsContent value="break-glass"><BreakGlassReviewPanel /></TabsContent>
          <TabsContent value="policies"><AbacRebacPoliciesPanel /></TabsContent>
          <TabsContent value="logs"><IamAuditLogsPanel /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
