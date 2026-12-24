export interface LegacyRedirect {
  from: string;
  to: string;
}

/**
 * Legacy URL alias redirects preserved for backwards link compatibility.
 */
export const LEGACY_REDIRECTS: readonly LegacyRedirect[] = [
  { from: "/add-invoice", to: "/invoices/add-invoice" },
  { from: "/applications/add-invoice", to: "/applications/invoices/add-invoice" },
  { from: "/applications/edit-invoice", to: "/applications/invoices/edit-invoice" },
  { from: "/applications/full-calendar", to: "/applications/calendar" },
  { from: "/applications/invoice-details", to: "/applications/invoices/invoice-details" },
  { from: "/applications/kanban-view", to: "/applications/kanban" },
  { from: "/attendance", to: "/hrm/attendance" },
  { from: "/clinic/doctors/doctors-list", to: "/clinic/doctors?view=list" },
  { from: "/designation", to: "/hrm/designation" },
  { from: "/edit-invoice", to: "/invoices/edit-invoice" },
  { from: "/email-verification", to: "/email-verification-cover" },
  { from: "/finance-accounts/insurance-claims", to: "/insurance-claims" },
  { from: "/forgot-password", to: "/forgot-password-cover" },
  { from: "/holidays", to: "/hrm/holidays" },
  { from: "/invoice-details", to: "/invoices/invoice-details" },
  { from: "/invoices-details", to: "/invoices/invoice-details" },
  { from: "/leave-type", to: "/hrm/leaves/types" },
  { from: "/leaves", to: "/hrm/leaves" },
  { from: "/login", to: "/login-cover" },
  { from: "/payroll", to: "/hrm/payroll" },
  { from: "/register", to: "/register-cover" },
  { from: "/reset-password", to: "/reset-password-cover" },
  { from: "/settings/notifications", to: "/notifications-settings" },
  { from: "/transactions", to: "/finance-accounts/transactions" },
  { from: "/two-step-verification", to: "/two-step-verification-cover" },
];
