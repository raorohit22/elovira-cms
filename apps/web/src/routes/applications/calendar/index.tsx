/**
 * Clinical Appointment Calendar Route Orchestrator wired cleanly to `/clinic/workspace/calendar`.
 * @module routes/applications/calendar/index
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ChevronDown, Download, FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { AddEventModal } from "@/features/calendar/components/AddEventModal";
import { ViewEventModal } from "@/features/calendar/components/ViewEventModal";
import { CalendarBoard } from "@/features/calendar/components/CalendarBoard";
import type { CalendarEvent, NewEventPayload } from "@/features/calendar/types/calendar";
import { useCalendarEventMutations, useCalendarEvents } from "@/lib/hooks/use-workspace";

function CalendarApplication() {
  const { data: apiEvents = [] } = useCalendarEvents();
  const { createEvent } = useCalendarEventMutations();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const events = useMemo<CalendarEvent[]>(
    () =>
      apiEvents.map((e) => ({
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end || undefined,
        backgroundColor: e.color || "transparent",
        className: "border-0 shadow-none hover:bg-transparent",
        extendedProps: {
          avatars: Array.isArray(e.avatars) ? e.avatars : [],
          location: e.category || "Clinic",
          description: e.description || "",
        },
      })),
    [apiEvents],
  );

  const handleDateClick = (arg: { dateStr: string }) => {
    setSelectedDate(new Date(arg.dateStr));
    setIsAddModalOpen(true);
  };

  const handleEventClick = (arg: { event: CalendarEvent }) => {
    setSelectedEvent(arg.event);
    setIsViewModalOpen(true);
  };

  const handleAddEvent = async (payload: NewEventPayload) => {
    const formattedDate = format(payload.date, "yyyy-MM-dd");
    const start = formattedDate + (payload.startTime ? `T${payload.startTime}:00` : "");
    const end = payload.endTime ? `${formattedDate}T${payload.endTime}:00` : undefined;
    try {
      await createEvent.mutateAsync({
        title: payload.name,
        description: payload.description || "",
        start,
        end,
        allDay: !payload.startTime,
        category: payload.location || "clinical",
        color: "#3b82f6",
        avatars: [],
      });
      toast.success("Calendar event scheduled");
    } catch {
      toast.error("Failed to create calendar event");
    }
  };

  return (
    <div className="w-full">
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
              <DropdownMenuItem onClick={() => window.print()} className="rounded-sm cursor-pointer">
                <FileText className="w-4 h-4 mr-2 text-slate-400" /> Export / Print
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

      <CalendarBoard
        events={events}
        onDateClick={handleDateClick}
        onEventClick={handleEventClick}
      />

      <AddEventModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEvent={handleAddEvent}
        initialDate={selectedDate}
      />

      <ViewEventModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        event={selectedEvent}
      />
    </div>
  );
}

export default CalendarApplication;
