/**
 * Medical Invoices & Billing Domain Contracts
 *
 * Defines domain models, line item formulas, patient bill recipient structures,
 * and form contracts for hospital invoicing.
 *
 * @module features/invoices/types
 */

/**
 * Permitted settlement status values for clinical invoices:
 * - `Paid`: Completely settled with zero outstanding balance due.
 * - `Partially Paid`: Fractional payment recognized with residual balance remaining.
 * - `Unpaid`: No payment recorded; active outstanding liability.
 */
export type InvoiceStatus = "Paid" | "Partially Paid" | "Unpaid";

/**
 * Patient recipient contact metadata attached to an invoice.
 */
export interface InvoicePatient {
  /** Full patient name */
  name: string;
  /** Relative asset URL for patient avatar */
  avatar: string;
  /** Contact email address for dispatching billing receipts */
  email: string;
}

/**
 * Core clinical invoice entity.
 */
export interface Invoice {
  /** Internal database record identifier */
  id: string;
  /** Human-readable invoice number (e.g., #INV-0001) */
  invoiceId: string;
  /** Patient bill recipient */
  patient: InvoicePatient;
  /** Issue date formatted in display format */
  createdDate: string;
  /** Due payment deadline date */
  dueDate: string;
  /** Total billed currency string (e.g., "$1,250") */
  amount: string;
  /** Current settlement lifecycle status */
  status: InvoiceStatus;
}

/**
 * Line item row within an invoice calculation grid.
 */
export interface InvoiceItemRow {
  /** Line item identifier */
  id: string;
  /** Service or medication name */
  item: string;
  /** Medical service department category */
  category: string;
  /** Staff type or recipient user designation */
  userType: string;
  /** Item description or clinical notes */
  details: string;
  /** Unit price / cost in base currency */
  cost: number;
  /** Quantity of units delivered */
  qty: number;
  /** Percentage discount applied (0 - 100) */
  discount: number;
  /** Calculated total for this line item: `cost * qty * (1 - discount/100)` */
  total: number;
}

/**
 * Comprehensive invoice creation and editing form state.
 */
export interface InvoiceFormData {
  /** Name of billed patient */
  patientName?: string;
  /** Notification email address */
  email?: string;
  /** Hospital department providing procedure */
  department?: string;
  /** Tax percentage rate */
  tax?: string;
  /** Client home / contact address */
  clientAddress?: string;
  /** Formal billing or insurance policy address */
  billingAddress?: string;
  /** Date of invoice issuance */
  invoiceDate?: Date;
  /** Payment due date */
  dueDate?: Date;
  /** Preferred or selected settlement method */
  paymentMethod?: string;
  /** Depository bank name for wire transfers */
  bankName?: string;
  /** General invoice annotations */
  notes?: string;
  /** Legal payment terms and hospital policy conditions */
  terms?: string;
}
