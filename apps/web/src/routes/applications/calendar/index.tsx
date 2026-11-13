/**
 * Clinical Appointment Calendar Route Orchestrator
 *
 * Route endpoint (`/applications/calendar/`):
 * - Manages appointment schedule collection in memory.
 * - Handles interactive date click triggers to schedule appointments.
 * - Handles event click triggers to view appointment details.
 * - Bridges `CalendarBoard`, `AddEventModal`, and `ViewEventModal`.
 *
 * @module routes/applications/calendar/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, Download, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/common/PageHeader";
import { INITIAL_EVENTS } from "@/config/constants";
import { AddEventModal } from "@/features/calendar/components/AddEventModal";
import { ViewEventModal } from "@/features/calendar/components/ViewEventModal";
import { CalendarBoard } from "@/features/calendar/components/CalendarBoard";
import type {
  CalendarEvent,
  NewEventPayload,
} from "@/features/calendar/types/calendar";

export const Route = createFileRoute("/applications/calendar/")({
  component: CalendarApplication,
});

/**
 * CalendarApplication Page
 *
 * Enterprise orchestrator for calendar scheduling.
 * Manages event list state, modal visibility, event creation lifecycle,
 * and view inspections with reusable modular components.
 */
function CalendarApplication() {
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS as CalendarEvent[]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const handleDateClick = (arg: { dateStr: string }) => {
    setSelectedDate(new Date(arg.dateStr));
    setIsAddModalOpen(true);
  };

  const handleEventClick = (arg: { event: any }) => {
    setSelectedEvent(arg.event);
    setIsViewModalOpen(true);
  };

  const handleAddEvent = (payload: NewEventPayload) => {
    const formattedDate = format(payload.date, "yyyy-MM-dd");
    const newEvent: CalendarEvent = {
      id: String(Date.now()),
      title: payload.name,
      start: formattedDate + (payload.startTime ? `T${payload.startTime}:00` : ""),
      end: formattedDate + (payload.endTime ? `T${payload.endTime}:00` : ""),
      backgroundColor: "transparent",
      className: "border-0 shadow-none hover:bg-transparent",
      extendedProps: {
        avatars: ["/src/assets/img/profiles/avatar-13.jpg"],
        location: payload.location,
        description: payload.description,
      },
    };

    setEvents((prev) => [...prev, newEvent]);
  };

  return (
    <div className="w-full">
      {/* Page Header */}
      <PageHeader
        title="Calendar"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications" },
          { title: "Calendar" },
        ]}
      >
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                <Download className="w-[18px] h-[18px] mr-1.5 text-slate-600 dark:text-slate-300" />
                Export
                <ChevronDown className="w-3.5 h-3.5 ml-1.5 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 p-1.5 rounded-sm">
              <DropdownMenuItem className="rounded-sm cursor-pointer">
                <FileText className="w-4 h-4 mr-2 text-slate-400" /> Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-sm cursor-pointer">
                <FileText className="w-4 h-4 mr-2 text-slate-400" /> Export as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white transition-all"
            onClick={() => {
              setSelectedDate(undefined);
              setIsAddModalOpen(true);
            }}
          >
            <Plus className="w-[18px] h-[18px] mr-1.5" /> Create
          </Button>
        </div>
      </PageHeader>

      {/* Main Calendar Grid Canvas */}
      <CalendarBoard
        events={events}
        onDateClick={handleDateClick}
        onEventClick={handleEventClick}
      />

      {/* Add Event Dialog Modal */}
      <AddEventModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEvent={handleAddEvent}
        initialDate={selectedDate}
      />

      {/* Event Details View Modal */}
      <ViewEventModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        event={selectedEvent}
      />
    </div>
  );
}

export default CalendarApplication;
