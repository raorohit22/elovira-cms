/**
 * @file mock-expenses.ts
 * @description Mock datasets for Expenses and Expense Categories matching expenses.html and expense-category.html.
 *
 * @module features/finance/expenses/data/mock-expenses
 */

import type {
  ExpenseItem,
  ExpenseCategory,
  ExpensePurchaser,
} from "../types/expense";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";

/**
 * List of authorized hospital staff who can purchase items or file expenses.
 */
export const MOCK_PURCHASERS: ExpensePurchaser[] = [
  { id: "staff-01", name: "James Adair", avatar: user01, role: "Admin", email: "james@trustcare.com" },
  { id: "staff-02", name: "Esther Schmidt", avatar: user02, role: "Reception", email: "esther@trustcare.com" },
  { id: "staff-03", name: "Judi Lenahan", avatar: user03, role: "Head Nurse", email: "judi@trustcare.com" },
  { id: "staff-04", name: "Robert Reid", avatar: user04, role: "Facility Manager", email: "robert@trustcare.com" },
  { id: "staff-05", name: "Dottie Sellers", avatar: doctor01, role: "Physician", email: "dottie@trustcare.com" },
  { id: "staff-06", name: "Cheryl Bilodeau", avatar: doctor02, role: "Surgeon", email: "cheryl@trustcare.com" },
  { id: "staff-07", name: "Diane Nash", avatar: doctor03, role: "Lab Director", email: "diane@trustcare.com" },
  { id: "staff-08", name: "Sally Cavazos", avatar: doctor04, role: "Pharmacist", email: "sally@trustcare.com" },
  { id: "staff-09", name: "Forest Heath", avatar: user06, role: "Medical Assistant", email: "forest@trustcare.com" },
];

/**
 * Standard expense categories matching expense-category.html and expenses.html dropdowns.
 */
export const INITIAL_CATEGORIES: ExpenseCategory[] = [
  { id: "cat-01", name: "Medical Supplies", status: "Active" },
  { id: "cat-02", name: "Laboratory", status: "Active" },
  { id: "cat-03", name: "Cleaning Services", status: "Active" },
  { id: "cat-04", name: "Medical Equipment Maintenance", status: "Active" },
  { id: "cat-05", name: "Staff Salaries & Wages", status: "Active" },
  { id: "cat-06", name: "Utilities", status: "Inactive" },
  { id: "cat-07", name: "Software & Licensing", status: "Active" },
  { id: "cat-08", name: "Facility Rent", status: "Active" },
  { id: "cat-09", name: "Waste Disposal Services", status: "Active" },
  { id: "cat-10", name: "Insurance Premiums", status: "Active" },
];

/**
 * Standard initial expenses ledger matching expenses.html rows.
 */
export const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: "exp-01",
    expenseName: "Gloves & Masks",
    category: "Medical Supplies",
    amount: 800,
    date: "30 Apr 2025",
    purchasedBy: MOCK_PURCHASERS[0],
    paymentMethod: "PayPal",
    status: "Approved",
  },
  {
    id: "exp-02",
    expenseName: "Microscope Parts",
    category: "Laboratory",
    amount: 930,
    date: "15 Apr 2025",
    purchasedBy: MOCK_PURCHASERS[1],
    paymentMethod: "Debit Card",
    status: "Pending",
  },
  {
    id: "exp-03",
    expenseName: "Thermometers",
    category: "Medical Supplies",
    amount: 850,
    date: "02 Apr 2025",
    purchasedBy: MOCK_PURCHASERS[2],
    paymentMethod: "Cheque",
    status: "Approved",
  },
  {
    id: "exp-04",
    expenseName: "Disinfectant Supplies",
    category: "Cleaning Services",
    amount: 700,
    date: "27 Mar 2025",
    purchasedBy: MOCK_PURCHASERS[3],
    paymentMethod: "Debit Card",
    status: "Rejected",
  },
  {
    id: "exp-05",
    expenseName: "IV Sets",
    category: "Medical Supplies",
    amount: 650,
    date: "12 Mar 2025",
    purchasedBy: MOCK_PURCHASERS[4],
    paymentMethod: "PayPal",
    status: "New",
  },
  {
    id: "exp-06",
    expenseName: "Reagent Refill",
    category: "Laboratory",
    amount: 430,
    date: "05 Mar 2025",
    purchasedBy: MOCK_PURCHASERS[5],
    paymentMethod: "Cheque",
    status: "Rejected",
  },
  {
    id: "exp-07",
    expenseName: "Centrifuge Tubes",
    category: "Laboratory",
    amount: 770,
    date: "20 Feb 2025",
    purchasedBy: MOCK_PURCHASERS[6],
    paymentMethod: "PayPal",
    status: "Approved",
  },
  {
    id: "exp-08",
    expenseName: "Surgical Gowns",
    category: "Medical Supplies",
    amount: 890,
    date: "14 Feb 2025",
    purchasedBy: MOCK_PURCHASERS[7],
    paymentMethod: "Debit Card",
    status: "Pending",
  },
  {
    id: "exp-09",
    expenseName: "Autoclave Pouches",
    category: "Medical Equipment Maintenance",
    amount: 460,
    date: "08 Feb 2025",
    purchasedBy: MOCK_PURCHASERS[8],
    paymentMethod: "Cheque",
    status: "Approved",
  },
  {
    id: "exp-10",
    expenseName: "Hand Sanitizer Bulk",
    category: "Cleaning Services",
    amount: 320,
    date: "01 Feb 2025",
    purchasedBy: MOCK_PURCHASERS[0],
    paymentMethod: "PayPal",
    status: "Approved",
  },
];
