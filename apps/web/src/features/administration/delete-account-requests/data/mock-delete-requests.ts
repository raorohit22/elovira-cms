/**
 * @file mock-delete-requests.ts
 * @description Standard mock dataset for Delete Account Requests matching delete-account-request.html.
 *
 * Implements:
 * - 10 authentic mock user delete requests with user avatars, requisition dates, and status
 * - Realistic fallback data for demo operations
 *
 * @module features/administration/delete-account-requests/data/mock-delete-requests
 */

import user08 from "@/assets/img/users/user-08.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user25 from "@/assets/img/users/user-25.jpg";
import user29 from "@/assets/img/users/user-29.jpg";
import user12 from "@/assets/img/users/user-12.jpg";
import type { DeleteAccountRequestItem } from "../types/delete-request";

export const INITIAL_DELETE_REQUESTS: DeleteAccountRequestItem[] = [
  {
    id: "req-01",
    userId: "usr-08",
    userName: "James Adair",
    userAvatar: user08,
    requisitionDate: "22 Apr 2025",
    deleteRequestDate: "30 Apr 2025",
    status: "Available",
    reason: "No longer working with the clinic organization.",
  },
  {
    id: "req-02",
    userId: "usr-03",
    userName: "Adam Milne",
    userAvatar: user03,
    requisitionDate: "12 Apr 2025",
    deleteRequestDate: "15 Apr 2025",
    status: "Available",
    reason: "Requested account retirement per data compliance policy.",
  },
  {
    id: "req-03",
    userId: "usr-04",
    userName: "Richard Clark",
    userAvatar: user04,
    requisitionDate: "01 Apr 2025",
    deleteRequestDate: "02 Apr 2025",
    status: "Unavailable",
    reason: "Pending resolution of outstanding billing receipts.",
  },
  {
    id: "req-04",
    userId: "usr-05",
    userName: "Robert Reid",
    userAvatar: user05,
    requisitionDate: "05 Mar 2025",
    deleteRequestDate: "12 Mar 2025",
    status: "Available",
    reason: "Transferred to partner hospital division.",
  },
  {
    id: "req-05",
    userId: "usr-06",
    userName: "Dottie Jeny",
    userAvatar: user06,
    requisitionDate: "20 Mar 2025",
    deleteRequestDate: "27 Mar 2025",
    status: "Available",
    reason: "Personal voluntary account cancellation.",
  },
  {
    id: "req-06",
    userId: "usr-07",
    userName: "Cheryl Bilodeau",
    userAvatar: user07,
    requisitionDate: "01 Mar 2025",
    deleteRequestDate: "05 Mar 2025",
    status: "Available",
    reason: "Contract term expired.",
  },
  {
    id: "req-07",
    userId: "usr-02",
    userName: "Valerie Padgett",
    userAvatar: user02,
    requisitionDate: "15 Feb 2025",
    deleteRequestDate: "24 Feb 2025",
    status: "Available",
    reason: "Retirement from practice.",
  },
  {
    id: "req-08",
    userId: "usr-25",
    userName: "Diane Nash",
    userAvatar: user25,
    requisitionDate: "09 Feb 2025",
    deleteRequestDate: "16 Feb 2025",
    status: "Available",
    reason: "Relocation abroad.",
  },
  {
    id: "req-09",
    userId: "usr-29",
    userName: "Sally Cavazos",
    userAvatar: user29,
    requisitionDate: "01 Feb 2025",
    deleteRequestDate: "01 Feb 2025",
    status: "Available",
    reason: "Duplicate registration cleanup.",
  },
  {
    id: "req-10",
    userId: "usr-12",
    userName: "Forest Heath",
    userAvatar: user12,
    requisitionDate: "12 Jan 2025",
    deleteRequestDate: "25 Jan 2025",
    status: "Available",
    reason: "Standard staff departure offboarding.",
  },
];
