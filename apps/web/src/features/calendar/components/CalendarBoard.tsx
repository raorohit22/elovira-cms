/**
 * Clinical Calendar Grid Board Component
 *
 * FullCalendar integration rendering appointment schedules:
 * - DayGrid (Month), TimeGrid (Week/Day), and interaction plugins.
 * - Custom event renderer displaying physician and participant avatar stacks.
 * - Date cell click trigger for rapid appointment creation.
 * - Event click trigger opening detailed appointment inspection modal.
 *
 * @module features/calendar/components/CalendarBoard
 */

import React from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { CalendarEvent } from "../types/calendar";

type FullCalendarProps = React.ComponentProps<typeof FullCalendar>;

export interface CalendarBoardProps {
  events: CalendarEvent[];
  onDateClick: (arg: { dateStr: string }) => void;
  onEventClick: (arg: { event: CalendarEvent }) => void;
}

/**
 * CalendarBoard Component
 *
 * Full-scale interactive calendar canvas. Renders multi-view schedule grids,
 * custom event avatar thumbnails, and interactive event / date click handlers.
 */
export const CalendarBoard: React.FC<CalendarBoardProps> = ({
  events,
  onDateClick,
  onEventClick,
}) => {
  const handleEventClick: FullCalendarProps["eventClick"] = (info) => {
    const ext = info.event.extendedProps as CalendarEvent["extendedProps"] | undefined;
    onEventClick({
      event: {
        id: info.event.id,
        title: info.event.title,
        start: info.event.startStr,
        end: info.event.endStr || undefined,
        extendedProps: ext,
      },
    });
  };

  const renderEventContent: FullCalendarProps["eventContent"] = (eventInfo) => {
    const avatars =
      (eventInfo.event.extendedProps as CalendarEvent["extendedProps"] | undefined)?.avatars ?? [];

    if (avatars.length > 0) {
      return (
        <div className="flex items-center" title={eventInfo.event.title}>
          {avatars.slice(0, 4).map((src: string, index: number) => (
            <img
              key={index}
              src={src}
              className="w-6 h-6 rounded-full object-cover mr-[2px]"
              alt="avatar"
            />
          ))}
          {avatars.length > 4 && (
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#ccc] text-xs text-slate-800 font-medium">
              +{avatars.length - 4}
            </span>
          )}
        </div>
      );
    }

    return (
      <div className="px-1.5 py-1 truncate text-xs font-medium text-white w-full rounded shadow-xs bg-primary border-primary">
        {eventInfo.event.title}
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs">
      <div className="p-4 sm:p-6 overflow-x-auto custom-scrollbar">
        <div className="min-w-[800px]">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "today prev,next",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay",
            }}
            events={events}
            dateClick={onDateClick}
            eventClick={handleEventClick}
            eventContent={renderEventContent}
            editable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            height={700}
          />
        </div>
      </div>
    </div>
  );
};
