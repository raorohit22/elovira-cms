/**
 * @file mock-transactions.ts
 * @description Standardized mock dataset for hospital Transactions ledger matching transactions.html.
 *
 * @module features/finance/transactions/data/mock-transactions
 */

import type { TransactionItem, TransactionPatient } from "../types/transaction";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user08 from "@/assets/img/users/user-08.jpg";
import user09 from "@/assets/img/users/user-09.jpg";
import user10 from "@/assets/img/users/user-10.jpg";

/**
 * Patient profiles associated with financial transactions.
 */
export const MOCK_TRANSACTION_PATIENTS: Record<string, TransactionPatient> = {
  p1: { id: "pat-01", name: "James Adair", avatar: user01, email: "james@gmail.com" },
  p2: { id: "pat-02", name: "Emily Johnson", avatar: user02, email: "emily@gmail.com" },
  p3: { id: "pat-03", name: "Robert Mitchell", avatar: user03, email: "robert@gmail.com" },
  p4: { id: "pat-04", name: "Sophia Miller", avatar: user04, email: "sophia@gmail.com" },
  p5: { id: "pat-05", name: "Daniel Anderson", avatar: user05, email: "daniel@gmail.com" },
  p6: { id: "pat-06", name: "Olivia Davis", avatar: user06, email: "olivia@gmail.com" },
  p7: { id: "pat-07", name: "Michael Thompson", avatar: user07, email: "michael@gmail.com" },
  p8: { id: "pat-08", name: "Isabella Wilson", avatar: user08, email: "isabella@gmail.com" },
  p9: { id: "pat-09", name: "Michael Trade", avatar: user09, email: "trade@gmail.com" },
  p10: { id: "pat-10", name: "John Elsass", avatar: user10, email: "john@gmail.com" },
};

/**
 * Standard initial transactions matching transactions.html rows.
 */
export const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: "tx-01",
    transactionId: "#TNX0025",
    patient: MOCK_TRANSACTION_PATIENTS.p1,
    description: "General Consultation",
    paidDate: "30 Apr 2025",
    paymentMethod: "PayPal",
    amount: 800,
    status: "Completed",
  },
  {
    id: "tx-02",
    transactionId: "#TNX0024",
    patient: MOCK_TRANSACTION_PATIENTS.p2,
    description: "Dental Cleaning",
    paidDate: "15 Apr 2025",
    paymentMethod: "Debit Card",
    amount: 930,
    status: "Pending",
  },
  {
    id: "tx-03",
    transactionId: "#TNX0023",
    patient: MOCK_TRANSACTION_PATIENTS.p3,
    description: "Eye Checkup",
    paidDate: "02 Apr 2025",
    paymentMethod: "Cheque",
    amount: 850,
    status: "Completed",
  },
  {
    id: "tx-04",
    transactionId: "#TNX0022",
    patient: MOCK_TRANSACTION_PATIENTS.p4,
    description: "X-Ray",
    paidDate: "27 Mar 2025",
    paymentMethod: "Debit Card",
    amount: 80,
    status: "Completed",
  },
  {
    id: "tx-05",
    transactionId: "#TNX0021",
    patient: MOCK_TRANSACTION_PATIENTS.p5,
    description: "Physiotherapy Session",
    paidDate: "12 Mar 2025",
    paymentMethod: "PayPal",
    amount: 650,
    status: "Completed",
  },
  {
    id: "tx-06",
    transactionId: "#TNX0020",
    patient: MOCK_TRANSACTION_PATIENTS.p6,
    description: "Cardiac Screening",
    paidDate: "05 Mar 2025",
    paymentMethod: "Cheque",
    amount: 430,
    status: "Completed",
  },
  {
    id: "tx-07",
    transactionId: "#TNX0019",
    patient: MOCK_TRANSACTION_PATIENTS.p7,
    description: "Skin Allergy Test",
    paidDate: "24 Feb 2025",
    paymentMethod: "Debit Card",
    amount: 300,
    status: "Pending",
  },
  {
    id: "tx-08",
    transactionId: "#TNX0018",
    patient: MOCK_TRANSACTION_PATIENTS.p8,
    description: "Blood Test",
    paidDate: "16 Feb 2025",
    paymentMethod: "Cheque",
    amount: 450,
    status: "Completed",
  },
  {
    id: "tx-09",
    transactionId: "#TNX0017",
    patient: MOCK_TRANSACTION_PATIENTS.p9,
    description: "ENT Consultation",
    paidDate: "01 Feb 2025",
    paymentMethod: "Debit Card",
    amount: 570,
    status: "Completed",
  },
  {
    id: "tx-10",
    transactionId: "#TNX0016",
    patient: MOCK_TRANSACTION_PATIENTS.p10,
    description: "Routine Health Checkup",
    paidDate: "18 Jan 2025",
    paymentMethod: "Credit Card",
    amount: 220,
    status: "Cancelled",
  },
];
