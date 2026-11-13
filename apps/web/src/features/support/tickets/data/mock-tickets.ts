/**
 * @file mock-tickets.ts
 * @description Mock data records for Support Tickets matching tickets.html.
 *
 * Implements:
 * - 10 authentic ticket records matching tickets.html with real avatars and ticket properties
 *
 * @module features/support/tickets/data/mock-tickets
 */

import user33 from "@/assets/img/users/user-33.jpg";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user08 from "@/assets/img/users/user-08.jpg";
import user10 from "@/assets/img/users/user-10.jpg";
import user12 from "@/assets/img/users/user-12.jpg";
import user14 from "@/assets/img/users/user-14.jpg";
import type { TicketItem } from "../types/ticket";

export const INITIAL_TICKETS: TicketItem[] = [
  {
    id: "tkt-1",
    ticketId: "#TKT020",
    createdBy: "Alberto Ripley",
    avatar: user33,
    subject: "Scheduling Error",
    createdDate: "30 Apr 2025",
    priority: "Low",
    assignee: "IT Team",
    status: "Resolved",
    category: "Technical Issues",
    phone: "+1 41245 54132",
    email: "alberto@example.com",
    description: "System threw an error when attempting to schedule recurring appointments for patient.",
  },
  {
    id: "tkt-2",
    ticketId: "#TKT019",
    createdBy: "Susan Babin",
    avatar: user01,
    subject: "Lab Upload Issue",
    createdDate: "15 Apr 2025",
    priority: "High",
    assignee: "Lab Technician",
    status: "Inprogress",
    category: "Technical Issues",
    phone: "+1 54554 54789",
    email: "susan@example.com",
    description: "Lab report PDFs fail to attach to patient clinical records upon upload.",
  },
  {
    id: "tkt-3",
    ticketId: "#TKT018",
    createdBy: "Carol Lam",
    avatar: user02,
    subject: "Auto Logout Complaint",
    createdDate: "02 Apr 2025",
    priority: "Medium",
    assignee: "System Admin",
    status: "Open",
    category: "User Role Issues",
    phone: "+1 43554 54985",
    email: "carol@example.com",
    description: "Session times out too quickly while filling lengthy patient diagnosis records.",
  },
  {
    id: "tkt-4",
    ticketId: "#TKT017",
    createdBy: "Marsha Noland",
    avatar: user04,
    subject: "Mobile View Problem",
    createdDate: "27 Mar 2025",
    priority: "Low",
    assignee: "EHR Support Team",
    status: "Closed",
    category: "Client Queries",
    phone: "+1 47554 54257",
    email: "marsha@example.com",
    description: "Table columns overlap when accessing the clinic schedule from a tablet or mobile screen.",
  },
  {
    id: "tkt-5",
    ticketId: "#TKT016",
    createdBy: "Irma Armstrong",
    avatar: user05,
    subject: "Performance Degradation",
    createdDate: "12 Mar 2025",
    priority: "High",
    assignee: "IT Team",
    status: "Resolved",
    category: "Technical Issues",
    phone: "+1 54114 57526",
    email: "irma@example.com",
    description: "Database queries are running slowly during peak outpatient consultation hours.",
  },
  {
    id: "tkt-6",
    ticketId: "#TKT015",
    createdBy: "Jesus Adams",
    avatar: user07,
    subject: "Role Assignment Bug",
    createdDate: "05 Mar 2025",
    priority: "Medium",
    assignee: "Admin Panel Support",
    status: "Inprogress",
    category: "User Role Issues",
    phone: "+1 51247 56574",
    email: "jesus@example.com",
    description: "Newly added nurse profiles cannot access the basic prescription dispensation panel.",
  },
  {
    id: "tkt-7",
    ticketId: "#TKT014",
    createdBy: "Ezra Belcher",
    avatar: user08,
    subject: "Reminder Failure",
    createdDate: "19 Feb 2025",
    priority: "Low",
    assignee: "Communications Specialist",
    status: "Open",
    category: "Client Queries",
    phone: "+1 41452 25741",
    email: "ezra@example.com",
    description: "SMS reminders were not dispatched for morning appointment bookings.",
  },
  {
    id: "tkt-8",
    ticketId: "#TKT013",
    createdBy: "Glen Lentz",
    avatar: user10,
    subject: "Incorrect Date Format",
    createdDate: "16 Feb 2025",
    priority: "High",
    assignee: "QA Department",
    status: "Closed",
    category: "Technical Issues",
    phone: "+1 51425 21498",
    email: "glen@example.com",
    description: "Invoices printed with MM/DD/YYYY instead of standard DD/MM/YYYY hospital format.",
  },
  {
    id: "tkt-9",
    ticketId: "#TKT012",
    createdBy: "Bernard Griffith",
    avatar: user12,
    subject: "Payment Gateway Error",
    createdDate: "01 Feb 2025",
    priority: "High",
    assignee: "Finance Support",
    status: "Resolved",
    category: "Payment Gateway Errors",
    phone: "+1 45214 98741",
    email: "bernard@example.com",
    description: "Stripe webhook failed to update transaction status to completed.",
  },
  {
    id: "tkt-10",
    ticketId: "#TKT011",
    createdBy: "John Elsass",
    avatar: user14,
    subject: "Missing Invoices in Export",
    createdDate: "20 Jan 2025",
    priority: "Medium",
    assignee: "Billing Department",
    status: "Inprogress",
    category: "Missing Invoices",
    phone: "+1 41245 32540",
    email: "john@example.com",
    description: "Exporting January billing records skipped draft and partially-paid accounts.",
  },
];
