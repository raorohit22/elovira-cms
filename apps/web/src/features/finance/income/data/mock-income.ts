/**
 * @file mock-income.ts
 * @description Standardized mock dataset for hospital Income module matching income.html.
 *
 * @module features/finance/income/data/mock-income
 */

import type { IncomeItem, IncomePayer } from "../types/income";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user08 from "@/assets/img/users/user-08.jpg";

/**
 * Standard list of patients / clients from whom hospital income is received.
 */
export const MOCK_INCOME_PAYERS: IncomePayer[] = [
  { id: "payer-01", name: "James Carter", avatar: user01, email: "james.carter@gmail.com", role: "Patient" },
  { id: "payer-02", name: "Emily Johnson", avatar: user02, email: "emily.j@gmail.com", role: "Patient" },
  { id: "payer-03", name: "Robert Mitchell", avatar: user03, email: "robert.m@gmail.com", role: "Patient" },
  { id: "payer-04", name: "Sophia Miller", avatar: user04, email: "sophia.m@gmail.com", role: "Patient" },
  { id: "payer-05", name: "Daniel Anderson", avatar: user05, email: "daniel.a@gmail.com", role: "Patient" },
  { id: "payer-06", name: "Olivia Davis", avatar: user06, email: "olivia.d@gmail.com", role: "Patient" },
  { id: "payer-07", name: "Michael Thompson", avatar: user07, email: "michael.t@gmail.com", role: "Patient" },
  { id: "payer-08", name: "Isabella Wilson", avatar: user08, email: "isabella.w@gmail.com", role: "Patient" },
];

/**
 * Standard initial income records matching income.html rows.
 */
export const INITIAL_INCOME: IncomeItem[] = [
  {
    id: "inc-01",
    incomeName: "General Consultation",
    amount: 800,
    date: "30 Apr 2025",
    receivedFrom: MOCK_INCOME_PAYERS[0],
    paymentMethod: "PayPal",
    status: "Received",
  },
  {
    id: "inc-02",
    incomeName: "Blood Test",
    amount: 930,
    date: "15 Apr 2025",
    receivedFrom: MOCK_INCOME_PAYERS[1],
    paymentMethod: "Debit Card",
    status: "Pending",
  },
  {
    id: "inc-03",
    incomeName: "MRI Scan",
    amount: 850,
    date: "02 Apr 2025",
    receivedFrom: MOCK_INCOME_PAYERS[2],
    paymentMethod: "Cheque",
    status: "Received",
  },
  {
    id: "inc-04",
    incomeName: "CT Scan",
    amount: 700,
    date: "27 Mar 2025",
    receivedFrom: MOCK_INCOME_PAYERS[3],
    paymentMethod: "Debit Card",
    status: "Received",
  },
  {
    id: "inc-05",
    incomeName: "Allergy Panel",
    amount: 650,
    date: "12 Mar 2025",
    receivedFrom: MOCK_INCOME_PAYERS[4],
    paymentMethod: "PayPal",
    status: "Pending",
  },
  {
    id: "inc-06",
    incomeName: "PET Scan",
    amount: 430,
    date: "05 Mar 2025",
    receivedFrom: MOCK_INCOME_PAYERS[5],
    paymentMethod: "Cheque",
    status: "Received",
  },
  {
    id: "inc-07",
    incomeName: "Orthopedic Checkup",
    amount: 300,
    date: "24 Feb 2025",
    receivedFrom: MOCK_INCOME_PAYERS[6],
    paymentMethod: "Debit Card",
    status: "Received",
  },
  {
    id: "inc-08",
    incomeName: "Thyroid Test",
    amount: 450,
    date: "16 Feb 2025",
    receivedFrom: MOCK_INCOME_PAYERS[7],
    paymentMethod: "Cheque",
    status: "Pending",
  },
  {
    id: "inc-09",
    incomeName: "Ultrasound Abdomen",
    amount: 520,
    date: "09 Feb 2025",
    receivedFrom: MOCK_INCOME_PAYERS[0],
    paymentMethod: "Bank Transfer",
    status: "Received",
  },
  {
    id: "inc-10",
    incomeName: "Dental Scaling",
    amount: 250,
    date: "03 Feb 2025",
    receivedFrom: MOCK_INCOME_PAYERS[1],
    paymentMethod: "Cash",
    status: "Failed",
  },
];
