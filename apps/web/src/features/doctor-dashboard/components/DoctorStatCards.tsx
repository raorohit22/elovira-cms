/**
 * @file DoctorStatCards.tsx
 * @description Row 1 KPI cards for Doctor Dashboard wired to live PostgreSQL telemetry via useDoctorDashboard.
 *
 * Implements:
 * - Card 1: Total Appointments with real count, trend badge, and Apache ECharts sparkline.
 * - Card 2: Online Consultations with telehealth breakdown.
 * - Card 3: Cancelled Appointments with rate badge.
 *
 * @module features/doctor-dashboard/components/DoctorStatCards
 */

import React, { useMemo } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import ReactECharts from "echarts-for-react";
import { useDoctorDashboard, type DoctorDashboardData } from "@/lib/hooks/use-doctor-portal";

interface StatItem {
  id: string;
  title: string;
  value: string;
  topBadge: string;
  topBadgeBg: string;
  icon: React.ReactNode;
  iconBorderClass: string;
  iconTextClass: string;
  chartData: number[];
  chartColor: string;
  trendPercentage: string;
  trendDirection: "up" | "down";
  trendText: string;
}

interface DoctorStatCardsProps {
  kpis?: DoctorDashboardData["kpis"];
}

export const DoctorStatCards: React.FC<DoctorStatCardsProps> = ({ kpis: propKpis }) => {
  const { data: dashboardData } = useDoctorDashboard();
  const kpis = propKpis ?? dashboardData?.kpis;

  const statItems: StatItem[] = useMemo(() => {
    const total = kpis?.totalAppointments?.value ?? 0;
    const online = kpis?.onlineConsultations?.value ?? 0;
    const cancelled = kpis?.cancelledAppointments?.value ?? 0;

    return [
      {
        id: "total-appointments",
        title: "Total Appointments",
        value: total.toLocaleString(),
        topBadge: kpis?.totalAppointments?.badge ?? "0%",
        topBadgeBg: "bg-success text-white",
        icon: <AnimatedIcon name="appointments" size={24} />,
        iconBorderClass: "border-primary/25 bg-primary/10",
        iconTextClass: "text-primary",
        chartData: kpis?.totalAppointments?.chartData?.length
          ? kpis.totalAppointments.chartData
          : [0, 0, 0, 0, 0, 0, 0],
        chartColor: "#2563EB",
        trendPercentage: kpis?.totalAppointments?.badge ?? "0%",
        trendDirection: "up",
        trendText: "in last 7 Days",
      },
      {
        id: "online-consultations",
        title: "Online Consultations",
        value: online.toLocaleString(),
        topBadge: kpis?.onlineConsultations?.badge ?? "0%",
        topBadgeBg: "bg-danger text-white",
        icon: <AnimatedIcon name="telehealth" size={24} />,
        iconBorderClass: "border-rose-500/25 bg-rose-500/10",
        iconTextClass: "text-danger",
        chartData: kpis?.onlineConsultations?.chartData?.length
          ? kpis.onlineConsultations.chartData
          : [0, 0, 0, 0, 0, 0, 0],
        chartColor: "#E04F16",
        trendPercentage: kpis?.onlineConsultations?.badge ?? "0%",
        trendDirection: "down",
        trendText: "in last 7 Days",
      },
      {
        id: "cancelled-appointments",
        title: "Cancelled Appointments",
        value: cancelled.toLocaleString(),
        topBadge: kpis?.cancelledAppointments?.badge ?? "0%",
        topBadgeBg: "bg-success text-white",
        icon: <AnimatedIcon name="inbox_requests" size={24} />,
        iconBorderClass: "border-emerald-500/25 bg-emerald-500/10",
        iconTextClass: "text-success",
        chartData: kpis?.cancelledAppointments?.chartData?.length
          ? kpis.cancelledAppointments.chartData
          : [0, 0, 0, 0, 0, 0, 0],
        chartColor: "#0E9384",
        trendPercentage: kpis?.cancelledAppointments?.badge ?? "0%",
        trendDirection: "up",
        trendText: "in last 7 Days",
      },
    ];
  }, [kpis]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {statItems.map((item) => (
        <StatCard key={item.id} item={item} />
      ))}
    </div>
  );
};

const StatCard: React.FC<{ item: StatItem }> = ({ item }) => {
  const chartOptions = useMemo(() => {
    return {
      grid: { top: 0, bottom: 0, left: 0, right: 0 },
      xAxis: {
        type: "category",
        show: false,
        data: item.chartData.map((_, i) => `${i}`),
      },
      yAxis: {
        type: "value",
        show: false,
      },
      series: [
        {
          type: "bar",
          barWidth: "40%",
          itemStyle: {
            color: item.chartColor,
            borderRadius: [2, 2, 0, 0],
          },
          data: item.chartData,
        },
      ],
      tooltip: { show: false },
    };
  }, [item.chartColor, item.chartData]);

  return (
    <div
      data-icon-trigger="true"
      className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex flex-col justify-between"
    >
      {/* Top Section */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{item.title}</p>
          <div className="flex items-center gap-1.5">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-0">
              {item.value}
            </h3>
            <span
              className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-sm ${item.topBadgeBg}`}
            >
              {item.topBadge}
            </span>
          </div>
        </div>

        <span
          className={`w-10 h-10 rounded-xs border flex items-center justify-center shrink-0 ${item.iconBorderClass}`}
        >
          {item.icon}
        </span>
      </div>

      {/* Bottom Sparkline & Trend Section */}
      <div className="flex items-end justify-between pt-1">
        <div className="w-[100px] h-[45px]">
          <ReactECharts
            option={chartOptions}
            style={{ height: "100%", width: "100%" }}
            opts={{ renderer: "svg" }}
          />
        </div>

        <div className="flex items-center gap-1 shrink-0 pb-1">
          {item.trendDirection === "up" ? (
            <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-sm bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center">
              {item.trendPercentage} <ArrowUp className="w-3 h-3 ml-0.5" />
            </span>
          ) : (
            <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-sm bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center">
              {item.trendPercentage} <ArrowDown className="w-3 h-3 ml-0.5" />
            </span>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400 m-0 truncate">
            {item.trendText}
          </p>
        </div>
      </div>
    </div>
  );
};
