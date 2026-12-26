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
  { from: "/cancellation-reason-settings", to: "/masters/services/cancellation-reasons" },
  { from: "/cities", to: "/masters/geographic/cities" },
  { from: "/clinic/doctors/doctors-list", to: "/clinic/doctors?view=list" },
  { from: "/clinic/specializations", to: "/masters/healthcare/specialties" },
  { from: "/countries", to: "/masters/geographic/countries" },
  { from: "/currencies-settings", to: "/masters/financial/currencies" },
  { from: "/designation", to: "/masters/healthcare/designations" },
  { from: "/edit-invoice", to: "/invoices/edit-invoice" },
  { from: "/email-verification", to: "/email-verification-cover" },
  { from: "/expense-category", to: "/masters/financial/expense-categories" },
  { from: "/finance-accounts/insurance-claims", to: "/insurance-claims" },
  { from: "/forgot-password", to: "/forgot-password-cover" },
  { from: "/holidays", to: "/hrm/holidays" },
  { from: "/hrm/departments", to: "/masters/healthcare/departments" },
  { from: "/hrm/designation", to: "/masters/healthcare/designations" },
  { from: "/invoice-details", to: "/invoices/invoice-details" },
  { from: "/invoices-details", to: "/invoices/invoice-details" },
  { from: "/leave-type", to: "/hrm/leaves/types" },
  { from: "/leaves", to: "/hrm/leaves" },
  { from: "/login", to: "/login-cover" },
  { from: "/payment-methods-settings", to: "/masters/financial/payment-methods" },
  { from: "/payroll", to: "/hrm/payroll" },
  { from: "/register", to: "/register-cover" },
  { from: "/reset-password", to: "/reset-password-cover" },
  { from: "/settings/notifications", to: "/notifications-settings" },
  { from: "/states", to: "/masters/geographic/states" },
  { from: "/tax-rates-settings", to: "/masters/financial/tax-categories" },
  { from: "/transactions", to: "/finance-accounts/transactions" },
  { from: "/two-step-verification", to: "/two-step-verification-cover" },
];
