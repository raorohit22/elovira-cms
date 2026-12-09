/**
 * @file index.tsx
 * @description Public Non-PHI Waiting Room Lobby Display (`/queue-display`) polling `/public/queue/display/:branchId`.
 * @module routes/queue-display/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Clock, Monitor, Users } from "lucide-react";

export const Route = createFileRoute("/queue-display/")({
  component: PublicQueueDisplayPage,
});

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:3000";

interface PublicBoardTicket {
  tokenNumber: string;
  displayLabel: string;
  status: string;
  priority: string;
  roomNumber: string;
  checkInTime: string;
}

interface PublicDisplayPayload {
  branchId: string;
  branchName: string;
  nowServing: PublicBoardTicket[];
  upNext: PublicBoardTicket[];
  stats: { waiting: number; serving: number; averageWaitMinutes: number };
  updatedAt: string;
}

function PublicQueueDisplayPage() {
  const [board, setBoard] = useState<PublicDisplayPayload | null>(null);

  useEffect(() => {
    let active = true;
    const loadBoard = () => {
      fetch(`${API_BASE}/public/queue/display/all`)
        .then((r) => r.json())
        .then((json: { data?: PublicDisplayPayload }) => {
          if (active && json.data) setBoard(json.data);
        })
        .catch(() => undefined);
    };
    loadBoard();
    const timer = setInterval(loadBoard, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <Monitor className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {board?.branchName || "Clinic Waiting Room"} — Live Token Board
            </h1>
            <p className="text-xs text-slate-400">
              Auto-refreshes every 5 seconds &bull; Privacy-masked display (No PHI)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-sm">
            <Users className="w-4 h-4 text-amber-400" />
            <span>Waiting: <strong>{board?.stats.waiting ?? 0}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-sm">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Est. Wait: <strong>{board?.stats.averageWaitMinutes ?? 10} min</strong></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-lg font-bold uppercase tracking-wider text-emerald-400">
            Now Serving
          </h2>
          {board && board.nowServing.length > 0 ? (
            board.nowServing.map((t) => (
              <div
                key={t.tokenNumber}
                className="rounded-md border border-emerald-500/40 bg-emerald-950/30 p-5 flex items-center justify-between"
              >
                <div>
                  <div className="text-4xl font-black font-mono text-white">{t.tokenNumber}</div>
                  <div className="text-sm text-emerald-200 mt-1">{t.displayLabel}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs uppercase text-emerald-300">Proceed To</div>
                  <div className="text-lg font-bold text-white">{t.roomNumber}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-md border border-slate-800 bg-slate-900/50 p-8 text-center text-slate-400 text-sm">
              No active call at counters right now.
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-bold uppercase tracking-wider text-sky-400">
            Up Next in Queue
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {board && board.upNext.length > 0 ? (
              board.upNext.map((t) => (
                <div
                  key={t.tokenNumber}
                  className="rounded-sm border border-slate-800 bg-slate-900 p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="text-2xl font-bold font-mono">{t.tokenNumber}</div>
                    <div className="text-xs text-slate-400">{t.displayLabel}</div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-xs bg-slate-800 text-slate-200 font-medium">
                    {t.priority}
                  </span>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-sm border border-slate-800 bg-slate-900/50 p-8 text-center text-slate-400 text-sm">
                Waiting room queue is clear.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
