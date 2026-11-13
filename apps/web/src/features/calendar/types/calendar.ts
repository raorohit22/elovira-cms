/**
 * Clinical Appointment & Scheduling Domain Contracts
 *
 * Defines FullCalendar event contracts, participant avatars, slot durations,
 * and authoring payloads for hospital scheduling.
 *
 * @module features/calendar/types
 */

/**
 * Calendar appointment event entity consumed by FullCalendar.
 */
export interface CalendarEvent {
  /** Unique appointment identifier */
  id: string;
  /** Primary appointment title or procedure name */
  title: string;
  /** ISO-8601 formatted start datetime or date string */
  start: string;
  /** ISO-8601 formatted end datetime or date string */
  end?: string;
  /** Background highlight color */
  backgroundColor?: string;
  /** CSS class name overrides applied to event element */
  className?: string;
  /** Extended hospital-specific metadata */
  extendedProps?: {
    /** Assigned physician and medical staff avatar asset URLs */
    avatars?: string[];
    /** Clinic room or ward location */
    location?: string;
    /** Clinical appointment notes */
    description?: string;
  };
}

/**
 * Creation payload emitted by `AddEventModal`.
 */
export interface NewEventPayload {
  /** Event or appointment headline name */
  name: string;
  /** Scheduled calendar date */
  date: Date;
  /** Start time string (e.g. "09:00 AM") */
  startTime?: string;
  /** End time string (e.g. "10:00 AM") */
  endTime?: string;
  /** Clinic room or facility location */
  location?: string;
  /** Additional procedural or consultation instructions */
  description?: string;
}
