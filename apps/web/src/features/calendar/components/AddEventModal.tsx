/**
 * Clinical Appointment Booking Modal Dialog Component
 *
 * Controlled modal for creating scheduled calendar events:
 * - Appointment title / procedure name input.
 * - Calendar date picker using shadcn `DatePicker`.
 * - Start time and end time selectors using `TimePicker`.
 * - Clinic location / room assignment input.
 * - Narrative instructions textarea.
 * - Emits validated `NewEventPayload` to calendar board state.
 *
 * @module features/calendar/components/AddEventModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  DatePicker,
  TimePicker,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import type { NewEventPayload } from "../types/calendar";

export interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEvent: (payload: NewEventPayload) => void;
  initialDate?: Date;
}

/**
 * AddEventModal Component
 *
 * Dedicated modal form for scheduling a new calendar event with date/time pickers,
 * location, and descriptive notes.
 */
export const AddEventModal: React.FC<AddEventModalProps> = ({
  isOpen,
  onClose,
  onAddEvent,
  initialDate,
}) => {
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useServerDraft<Date | undefined>(
    initialDate,
    `${initialDate?.getTime() ?? ""}-${isOpen}`,
  );
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventName || !eventDate) return;

    onAddEvent({
      name: eventName,
      date: eventDate,
      startTime,
      endTime,
      location,
      description,
    });

    // Reset fields
    setEventName("");
    setStartTime("");
    setEndTime("");
    setLocation("");
    setDescription("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Event"
      className="sm:max-w-lg"
    >
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 h-full">
        <div className="p-2">
          {/* Row 1: Event Name & Event Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <Label
                htmlFor="modal-event-name"
                className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block"
              >
                Event Name
              </Label>
              <Input
                id="modal-event-name"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs"
                required
              />
            </div>

            <div>
              <Label
                htmlFor="modal-event-date"
                className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block"
              >
                Event Date
              </Label>
              <DatePicker
                date={eventDate}
                setDate={setEventDate}
                className="w-full"
                captionLayout="dropdown"
                startMonth={new Date(1950, 0)}
                endMonth={new Date(2050, 11)}
              />
            </div>
          </div>

          {/* Start / End Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <Label
                htmlFor="modal-start-time"
                className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block"
              >
                Start Time
              </Label>
              <TimePicker
                value={startTime}
                onChange={setStartTime}
                placeholder="Select start time"
              />
            </div>
            <div>
              <Label
                htmlFor="modal-end-time"
                className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block"
              >
                End Time
              </Label>
              <TimePicker
                value={endTime}
                onChange={setEndTime}
                placeholder="Select end time"
              />
            </div>
          </div>

          {/* Event Location */}
          <div className="mb-3">
            <Label
              htmlFor="modal-event-location"
              className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block"
            >
              Event Location
            </Label>
            <Input
              id="modal-event-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs"
            />
          </div>

          {/* Descriptions */}
          <div className="mb-0">
            <Label
              htmlFor="modal-event-desc"
              className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block"
            >
              Descriptions
            </Label>
            <Textarea
              id="modal-event-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border-slate-200 dark:border-slate-700 bg-transparent text-sm shadow-xs"
            />
          </div>
        </div>

        {/* Modal Actions */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="text-white">
            Add Event
          </Button>
        </div>
      </form>
    </Modal>
  );
};
