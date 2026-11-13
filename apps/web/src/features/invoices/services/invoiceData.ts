/**
 * Clinical Invoices Mock Seed Dataset Service
 *
 * Provides initial billing records representing consultations, hospital stays,
 * and surgical procedures across statuses (`Paid`, `Partially Paid`, `Unpaid`).
 *
 * @module features/invoices/services/invoiceData
 */

import type { Invoice } from "../types/invoice";

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: "1",
    invoiceId: "#INV0025",
    patient: {
      name: "James Adair",
      email: "james.adair@example.com",
      avatar: "/src/assets/img/profiles/avatar-01.jpg",
    },
    createdDate: "30 Apr 2025",
    dueDate: "30 Apr 2025",
    amount: "$800",
    status: "Paid",
  },
  {
    id: "2",
    invoiceId: "#INV0024",
    patient: {
      name: "Emily Johnson",
      email: "emily.johnson@example.com",
      avatar: "/src/assets/img/profiles/avatar-02.jpg",
    },
    createdDate: "15 Apr 2025",
    dueDate: "15 Apr 2025",
    amount: "$930",
    status: "Partially Paid",
  },
  {
    id: "3",
    invoiceId: "#INV0023",
    patient: {
      name: "Robert Mitchell",
      email: "robert.mitchell@example.com",
      avatar: "/src/assets/img/profiles/avatar-03.jpg",
    },
    createdDate: "02 Apr 2025",
    dueDate: "02 Apr 2025",
    amount: "$850",
    status: "Unpaid",
  },
  {
    id: "4",
    invoiceId: "#INV0022",
    patient: {
      name: "Sophia Miller",
      email: "sophia.miller@example.com",
      avatar: "/src/assets/img/profiles/avatar-04.jpg",
    },
    createdDate: "27 Mar 2025",
    dueDate: "27 Mar 2025",
    amount: "$700",
    status: "Paid",
  },
  {
    id: "5",
    invoiceId: "#INV0021",
    patient: {
      name: "Daniel Anderson",
      email: "daniel.anderson@example.com",
      avatar: "/src/assets/img/profiles/avatar-05.jpg",
    },
    createdDate: "12 Mar 2025",
    dueDate: "12 Mar 2025",
    amount: "$650",
    status: "Partially Paid",
  },
  {
    id: "6",
    invoiceId: "#INV0020",
    patient: {
      name: "Olivia Davis",
      email: "olivia.davis@example.com",
      avatar: "/src/assets/img/profiles/avatar-06.jpg",
    },
    createdDate: "05 Mar 2025",
    dueDate: "05 Mar 2025",
    amount: "$430",
    status: "Unpaid",
  },
  {
    id: "7",
    invoiceId: "#INV0019",
    patient: {
      name: "Michael Thompson",
      email: "michael.thompson@example.com",
      avatar: "/src/assets/img/profiles/avatar-07.jpg",
    },
    createdDate: "24 Feb 2025",
    dueDate: "24 Feb 2025",
    amount: "$300",
    status: "Paid",
  },
  {
    id: "8",
    invoiceId: "#INV0018",
    patient: {
      name: "Isabella Wilson",
      email: "isabella.wilson@example.com",
      avatar: "/src/assets/img/profiles/avatar-08.jpg",
    },
    createdDate: "16 Feb 2025",
    dueDate: "16 Feb 2025",
    amount: "$450",
    status: "Unpaid",
  },
  {
    id: "9",
    invoiceId: "#INV0017",
    patient: {
      name: "Michael Trade",
      email: "michael.trade@example.com",
      avatar: "/src/assets/img/profiles/avatar-09.jpg",
    },
    createdDate: "01 Feb 2025",
    dueDate: "01 Feb 2025",
    amount: "$570",
    status: "Paid",
  },
  {
    id: "10",
    invoiceId: "#INV0016",
    patient: {
      name: "Ava Robinson",
      email: "ava.robinson@example.com",
      avatar: "/src/assets/img/profiles/avatar-10.jpg",
    },
    createdDate: "25 Jan 2025",
    dueDate: "25 Jan 2025",
    amount: "$800",
    status: "Unpaid",
  },
];
