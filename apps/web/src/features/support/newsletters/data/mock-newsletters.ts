/**
 * @file mock-newsletters.ts
 * @description Mock data records for Support Newsletters matching newsletters.html.
 *
 * Implements:
 * - 10 authentic subscriber emails and subscription dates
 *
 * @module features/support/newsletters/data/mock-newsletters
 */

import type { NewsletterItem } from "../types/newsletter";

export const INITIAL_NEWSLETTERS: NewsletterItem[] = [
  {
    id: "nl-1",
    email: "ruth@gmail.com",
    createdOn: "30 Apr 2025",
  },
  {
    id: "nl-2",
    email: "john@gmail.com",
    createdOn: "15 Apr 2025",
  },
  {
    id: "nl-3",
    email: "mary@gmail.com",
    createdOn: "02 Apr 2025",
  },
  {
    id: "nl-4",
    email: "emma@gmail.com",
    createdOn: "27 Mar 2025",
  },
  {
    id: "nl-5",
    email: "kelly@gmail.com",
    createdOn: "30 Apr 2025",
  },
  {
    id: "nl-6",
    email: "oscar@gmail.com",
    createdOn: "12 Mar 2025",
  },
  {
    id: "nl-7",
    email: "daniel@gmail.com",
    createdOn: "05 Mar 2025",
  },
  {
    id: "nl-8",
    email: "chris@gmail.com",
    createdOn: "24 Feb 2025",
  },
  {
    id: "nl-9",
    email: "steve@gmail.com",
    createdOn: "16 Feb 2025",
  },
  {
    id: "nl-10",
    email: "charles@gmail.com",
    createdOn: "01 Feb 2025",
  },
];
