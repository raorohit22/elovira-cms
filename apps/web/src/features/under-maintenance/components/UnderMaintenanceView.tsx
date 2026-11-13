/**
 * @file UnderMaintenanceView.tsx
 * @description Under Maintenance presentation component matching under-maintenance.html.
 *
 * Implements:
 * - Brand logo (light/dark adaptive)
 * - Under-maintenance SVG vector illustration (under-maintanence.svg)
 * - Informative headline: "We Will Return Shortly."
 * - Descriptive notice regarding system technology upgrades
 * - Maintenance status indicator badge
 * - "Back to Dashboard" action button linking to home dashboard
 * - "Refresh Status" interactive trigger
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/under-maintenance/components/UnderMaintenanceView
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, RefreshCw, Wrench, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import underMaintenanceImg from "@/assets/img/bg/under-maintanence.svg";

export const UnderMaintenanceView: React.FC = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);

  /**
   * Simulates checking server status for upcoming operational availability
   */
  const handleCheckStatus = () => {
    setIsRefreshing(true);
    setRefreshMessage(null);
    setTimeout(() => {
      setIsRefreshing(false);
      setRefreshMessage("System is still undergoing scheduled database optimization. Please check back shortly.");
    }, 900);
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-12 shadow-xs">
      <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center my-auto">
        {/* Brand Logo */}
        <div className="mb-4">
          <img
            src={logo}
            alt="Preclinic Logo"
            className="h-9 dark:hidden mx-auto"
          />
          <img
            src={logoWhite}
            alt="Preclinic Logo"
            className="h-9 hidden dark:block mx-auto"
          />
        </div>

        {/* Maintenance Illustration */}
        <div className="mb-6 max-w-sm sm:max-w-md w-full px-4">
          <img
            src={underMaintenanceImg}
            alt="Under Maintenance"
            className="w-full h-auto object-contain mx-auto max-h-64"
          />
        </div>

        {/* Maintenance Mode Status Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40 mb-3 shadow-xs">
          <Wrench className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>Scheduled Infrastructure Maintenance</span>
        </div>

        {/* Informative Headline */}
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
          We Will Return Shortly.
        </h2>

        {/* Subtitle / Notice */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-md">
          We&apos;re working on new technology upgrades. We regret any inconvenience this has caused. Our engineering team is finalizing core clinical database updates.
        </p>

        {/* Status notification toast/box if user checked */}
        {refreshMessage && (
          <div className="flex items-center gap-2 p-3 mb-6 text-xs rounded-xs bg-slate-50 text-slate-700 border border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700 shadow-xs max-w-md text-left animate-in fade-in duration-200">
            <ShieldAlert className="w-4 h-4 text-primary shrink-0" />
            <span>{refreshMessage}</span>
          </div>
        )}

        {/* Actions Group */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button
              size="sm"
              className="h-9 px-4 text-xs rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCheckStatus}
            disabled={isRefreshing}
            className="h-9 px-4 text-xs rounded-sm border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs font-medium flex items-center gap-1.5"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-primary" : ""}`}
            />
            <span>{isRefreshing ? "Checking..." : "Refresh Status"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
