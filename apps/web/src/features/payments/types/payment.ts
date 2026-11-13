/**
 * Hospital Payments & Financial Ledger Domain Contracts
 *
 * Defines entities, settlement statuses, and form state models for clinical payments.
 *
 * @module features/payments/types
 */

/**
 * Payment reconciliation status:
 * - `Paid`: Fully cleared transaction.
 * - `Partially Paid`: Fractional clearance with remaining balance.
 * - `Unpaid`: Uncleared payment receipt or pending cheque.
 */
export type PaymentStatus = "Paid" | "Partially Paid" | "Unpaid";

/**
 * Patient payer details attached to a payment transaction.
 */
export interface PaymentPatient {
  /** Full patient name */
  name: string;
  /** Relative asset URL for patient avatar image */
  avatar: string;
  /** Notification email address */
  email: string;
}

/**
 * Financial ledger transaction record.
 */
export interface Payment {
  /** Internal unique record identifier */
  id: string;
  /** Human-readable transaction identifier (e.g., #PAY-0012) */
  paymentId: string;
  /** Patient submitting payment */
  patient: PaymentPatient;
  /** Date and time transaction recognized */
  createdDate: string;
  /** Monetary amount received (e.g. "$500") */
  amount: string;
  /** Clinical practitioner or doctor who provided service */
  doctor: string;
  /** Current transaction status */
  status: PaymentStatus;
}

/**
 * Payment authoring and editing form contract.
 */
export interface PaymentFormData {
  /** Identifier of associated invoice */
  invoiceId: string;
  /** Patient name string */
  patient: string;
  /** Attending physician name */
  doctor: string;
  /** Transaction recognition date */
  paidDate: string;
  /** Transaction value */
  amount: string;
  /** Payment instrument (e.g. Credit Card, Cash, Bank Transfer, Cheque) */
  paymentMethod: string;
  /** Settlement status */
  status: string;
  /** Accounting remarks or transaction notes */
  notes?: string;
}
