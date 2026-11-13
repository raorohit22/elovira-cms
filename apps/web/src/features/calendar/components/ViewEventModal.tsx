/**
 * Clinical Appointment Details Inspection Modal Component
 *
 * Read-only modal dialog providing:
 * - Appointment title and dark styled header.
 * - Formatted appointment date range.
 * - Start/end duration timestamp.
 * - Facility room or clinic location with map pin icon.
 * - Narrative consultation notes.
 *
 * @module features/calendar/components/ViewEventModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Calendar, Clock, MapPin, FileText } from "lucide-react";
import type { CalendarEvent } from "../types/calendar";

export interface ViewEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEvent | null;
}

/**
 * ViewEventModal Component
 *
 * Dark header inspection modal presenting event metadata:
 * formatted calendar dates, time stamps, physical/virtual location, and event notes.
 */
export const ViewEventModal: React.FC<ViewEventModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  if (!event) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={event.title || "Event Details"}
      className="sm:max-w-md"
      headerClassName="bg-[#212529] dark:bg-slate-950"
      titleClassName="text-white"
    >
      <div className="px-5 py-5 bg-white dark:bg-slate-900 flex flex-col gap-5">
        {/* Date Display */}
        <div className="flex items-start text-[15px] font-normal text-slate-800 dark:text-slate-200">
          <Calendar
            className="w-[18px] h-[18px] mr-3 mt-[2px] shrink-0 text-slate-800 dark:text-slate-200"
            strokeWidth={1.5}
          />
          <span className="leading-relaxed">
            {event.start ? new Date(event.start).toDateString() : ""}
            {event.end ? ` to ${new Date(event.end).toDateString()}` : ""}
          </span>
        </div>

        {/* Time Display */}
        {(event.start || event.end) && (
          <div className="flex items-start text-[15px] font-normal text-slate-800 dark:text-slate-200">
            <Clock
              className="w-[18px] h-[18px] mr-3 mt-[2px] shrink-0 text-slate-800 dark:text-slate-200"
              strokeWidth={1.5}
            />
            <span className="leading-relaxed">
              {event.start
                ? new Date(event.start).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "All Day"}
              {event.end
                ? ` to ${new Date(event.end).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : ""}
            </span>
          </div>
        )}

        {/* Location Display */}
        <div className="flex items-start text-[15px] font-normal text-slate-800 dark:text-slate-200">
          <MapPin
            className="w-[18px] h-[18px] mr-3 mt-[2px] shrink-0 text-slate-800 dark:text-slate-200"
            strokeWidth={1.5}
          />
          <span className="leading-relaxed">
            {event.extendedProps?.location || "No Location provided"}
          </span>
        </div>

        {/* Description Display */}
        <div className="flex items-start text-[15px] font-normal text-slate-800 dark:text-slate-200">
          <FileText
            className="w-[18px] h-[18px] mr-3 mt-[2px] shrink-0 text-slate-800 dark:text-slate-200"
            strokeWidth={1.5}
          />
          <span className="leading-relaxed">
            {event.extendedProps?.description ||
              "No description available for this event."}
          </span>
        </div>
      </div>
    </Modal>
  );
};
