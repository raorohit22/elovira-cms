/**
 * @file mock-contact-messages.ts
 * @description Mock data records for Support Contact Messages matching contact-messages.html.
 *
 * Implements:
 * - 10 authentic contact messages with customer avatars, names, phone numbers, emails, messages, and dates
 *
 * @module features/support/contact-messages/data/mock-contact-messages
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
import type { ContactMessageItem } from "../types/contact-message";

export const INITIAL_CONTACT_MESSAGES: ContactMessageItem[] = [
  {
    id: "msg-1",
    name: "Alberto Ripley",
    avatar: user33,
    phone: "+1 41245 54132",
    email: "alberto@example.com",
    message: "Unable to log into my account. Can you assist?",
    createdOn: "30 Apr 2025",
  },
  {
    id: "msg-2",
    name: "Susan Babin",
    avatar: user01,
    phone: "+1 54554 54789",
    email: "susan@example.com",
    message: "My invoices are not being sent to clients. Please help!",
    createdOn: "15 Apr 2025",
  },
  {
    id: "msg-3",
    name: "Carol Lam",
    avatar: user02,
    phone: "+1 43554 54985",
    email: "carol@example.com",
    message: "How do I integrate payment gateways for faster transactions?",
    createdOn: "02 Apr 2025",
  },
  {
    id: "msg-4",
    name: "Marsha Noland",
    avatar: user04,
    phone: "+1 47554 54257",
    email: "marsha@example.com",
    message: "I need help generating financial reports for my business.",
    createdOn: "27 Mar 2025",
  },
  {
    id: "msg-5",
    name: "Irma Armstrong",
    avatar: user05,
    phone: "+1 54114 57526",
    email: "irma@example.com",
    message: "Can I upgrade my plan without losing my existing data?",
    createdOn: "12 Mar 2025",
  },
  {
    id: "msg-6",
    name: "Jesus Adams",
    avatar: user07,
    phone: "+1 51247 56574",
    email: "jesus@example.com",
    message: "How does the system calculate taxes automatically?",
    createdOn: "05 Mar 2025",
  },
  {
    id: "msg-7",
    name: "Ezra Belcher",
    avatar: user08,
    phone: "+1 41452 25741",
    email: "ezra@example.com",
    message: "The mobile app crashes frequently when generating invoices.",
    createdOn: "19 Feb 2025",
  },
  {
    id: "msg-8",
    name: "Glen Lentz",
    avatar: user10,
    phone: "+1 51425 21498",
    email: "glen@example.com",
    message: "How do I categorize expenses for better tracking?",
    createdOn: "16 Feb 2025",
  },
  {
    id: "msg-9",
    name: "Bernard Griffith",
    avatar: user12,
    phone: "+1 45214 98741",
    email: "bernard@example.com",
    message: "Can I customize invoice templates with my company branding?",
    createdOn: "01 Feb 2025",
  },
  {
    id: "msg-10",
    name: "John Elsass",
    avatar: user14,
    phone: "+1 41245 32540",
    email: "john@example.com",
    message: "How can I add team members with different permission levels?",
    createdOn: "20 Jan 2025",
  },
];
