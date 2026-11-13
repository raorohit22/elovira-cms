/**
 * @file mock-announcements.ts
 * @description Mock data records for Support Announcements matching announcements.html.
 *
 * Implements:
 * - 10 authentic announcement records spanning System Updates, Service Updates, Notices, and Audits
 *
 * @module features/support/announcements/data/mock-announcements
 */

import type { AnnouncementItem } from "../types/announcement";

export const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: "ann-1",
    createdOn: "30 Apr 2025",
    title: "System Maintenance Scheduled",
    content: "Platform will be under maintenance on 07 Apr from 1 AM to 3 AM.",
    type: "System Update",
    status: "Active",
  },
  {
    id: "ann-2",
    createdOn: "15 Apr 2025",
    title: "New Lab Test Packages Added",
    content: "New health checkup and diagnostic packages now available for booking.",
    type: "Service Update",
    status: "Active",
  },
  {
    id: "ann-3",
    createdOn: "02 Apr 2025",
    title: "Staff Training Program",
    content: "Mandatory EMR training for all staff on 02 Apr at 10 AM in Meeting Room 1.",
    type: "Service Update",
    status: "Active",
  },
  {
    id: "ann-4",
    createdOn: "27 Mar 2025",
    title: "Patient Feedback System Launched",
    content: "A new digital form is now available for feedback after appointments.",
    type: "Internal Notice",
    status: "Inactive",
  },
  {
    id: "ann-5",
    createdOn: "12 Mar 2025",
    title: "Pharmacy Stock Audit Notice",
    content: "Pharmacy stock audit will take place on 15 Mar. Minimal delays expected in outpatient prescriptions.",
    type: "Staff Update",
    status: "Active",
  },
  {
    id: "ann-6",
    createdOn: "05 Mar 2025",
    title: "Lab Closed for Renovation",
    content: "Lab services will pause 20–22 Mar for upgrades. Alternate slots available at west wing.",
    type: "Service Update",
    status: "Active",
  },
  {
    id: "ann-7",
    createdOn: "24 Feb 2025",
    title: "Referral Program Live",
    content: "Refer new patients to earn clinic reward points and wellness consultation discounts.",
    type: "Pharmacy Notice",
    status: "Inactive",
  },
  {
    id: "ann-8",
    createdOn: "16 Feb 2025",
    title: "Emergency Contact Directory Updated",
    content: "All hospital department heads must verify their updated emergency call trees.",
    type: "Staff Update",
    status: "Active",
  },
  {
    id: "ann-9",
    createdOn: "01 Feb 2025",
    title: "COVID-19 Booster Drive",
    content: "Annual booster vaccination drive organized at main reception this Saturday.",
    type: "Service Update",
    status: "Active",
  },
  {
    id: "ann-10",
    createdOn: "20 Jan 2025",
    title: "Holiday Working Hours Announced",
    content: "Outpatient department will operate on reduced schedule during upcoming holidays.",
    type: "Internal Notice",
    status: "Active",
  },
];
