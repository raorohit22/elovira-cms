/**
 * @file settings.ts
 * @description Type definitions for Settings pages (Sitemap, Ban IP, Storage, Backups, Cronjob, Finance & Accounts, etc.)
 *
 * @module features/settings/types/settings
 */

export interface SitemapItem {
  id: string;
  url: string;
  filename: string;
  lastGenerated?: string;
  pagesCount?: number;
}

export interface BanIpItem {
  id: string;
  ipAddress: string;
  reason: string;
  createdOn: string;
}

export interface BackupItem {
  id: string;
  name: string;
  size: string;
  createdOn: string;
}

export interface StorageConfig {
  localStorageEnabled: boolean;
  awsEnabled: boolean;
  awsAccessKey?: string;
  awsSecretKey?: string;
  awsBucket?: string;
  awsRegion?: string;
}

export interface CronjobConfig {
  cronLink: string;
  executionInterval: string;
  lastRun?: string;
  nextRun?: string;
  status?: "Active" | "Paused" | "Error";
}

export interface SystemUpdateInfo {
  currentVersion: string;
  latestVersion: string;
  lastChecked: string;
  isUpToDate: boolean;
  purchaseKey?: string;
  userName?: string;
  changelog: Array<{
    version: string;
    date: string;
    notes: string[];
  }>;
}

export interface PaymentMethodItem {
  id: string;
  name: string;
  createdOn: string;
  status: "Active" | "Inactive";
}

export interface BankAccountItem {
  id: string;
  accountHolderName: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  abaNumber: string;
  status: "Active" | "Inactive";
}

export interface TaxRateItem {
  id: string;
  name: string;
  rate: string;
  createdOn: string;
  status: "Active" | "Inactive";
}

export interface CurrencyItem {
  id: string;
  name: string;
  code: string;
  symbol: string;
  exchangeRate: string;
  isDefault: boolean;
  status: "Active" | "Inactive";
}

/** Email provider configuration card (email-settings.html) */
export interface EmailProviderItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  isEnabled: boolean;
}

/** Email template item (email-templates-settings.html) */
export interface EmailTemplateItem {
  id: string;
  templateName: string;
  subjectTemplate?: string;
  bodyTemplate?: string;
  variables?: string[];
  createdOn: string;
  status: "Active" | "Inactive";
}

/** SMS gateway provider card (sms-gateways-settings.html) */
export interface SmsGatewayItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  connectionStatus: "Connected" | "Not Connected";
  isEnabled: boolean;
}

/** SMS template item (sms-templates-settings.html) */
export interface SmsTemplateItem {
  id: string;
  templateName: string;
  bodyTemplate?: string;
  variables?: string[];
  createdOn: string;
  status: "Active" | "Inactive";
}

/** GDPR cookies configuration (gdpr-cookies-settings.html) */
export interface GdprCookiesConfig {
  cookiesPosition: string;
  agreeButtonText: string;
  declineButtonText: string;
  showDeclineButton: boolean;
  linksForCookiesPage: string;
  cookiesContentText: string;
}


/** Invoice settings configuration (invoice-settings.html) */
export interface InvoiceConfig {
  invoiceImage: string;
  invoicePrefix: string;
  invoiceRoundoff: string;
  roundoffEnabled: boolean;
  showCompanyDetails: boolean;
  invoiceTerms: string;
}

/** Invoice template card item (invoice-templates-settings.html) */
export interface InvoiceTemplateItem {
  id: string;
  title: string;
  thumbnail: string;
  fullImage: string;
  isStarred: boolean;
}

/** Signature item (signatures-settings.html) */
export interface SignatureItem {
  id: string;
  name: string;
  image: string;
  isDefault: boolean;
  status: "Active" | "Inactive";
}

/** Custom field item (custom-fields-settings.html) */
export interface CustomFieldItem {
  id: string;
  module: "Patient" | "Staff" | "Appointment" | "Billing";
  label: string;
  type: "Text" | "Number" | "Password" | "File" | "Select";
  defaultValue: string;
  isRequired: boolean;
  status: "Active" | "Inactive";
}


/** Automatic reminder entry (appointment-settings.html) */
export interface AppointmentReminderItem {
  id: string;
  type: "Email" | "SMS";
  template: string;
  daysBefore: string;
}

/** Appointment settings configuration (appointment-settings.html) */
export interface AppointmentSettingsConfig {
  autoNotifyUpcoming: boolean;
  weekendRemindersOnFriday: boolean;
  autoCancelOnNoOrCancel: boolean;
  automaticReminders: AppointmentReminderItem[];
  smsReminderTemplate: string;
  emailReminderTemplate: string;
  sendReminderOnNewBooking: boolean;
  bookingReminderType: "Email" | "SMS";
  bookingReminderTemplate: string;
}

/** Working day hours (working-hours-settings.html) */
export interface WorkingDayItem {
  day: string;
  isEnabled: boolean;
  startTime: string;
  endTime: string;
}

/** Break hour item (working-hours-settings.html) */
export interface BreakHourItem {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
}

/** Working hours configuration (working-hours-settings.html) */
export interface WorkingHoursConfig {
  productiveTime: string;
  workingDays: WorkingDayItem[];
  breakHours: BreakHourItem[];
  lunchDuration: string;
  lunchTime: string;
}

/** Cancellation reason item (cancellation-reason-settings.html) */
export interface CancellationReasonItem {
  id: string;
  reason: string;
  createdOn: string;
  isRequired: boolean;
  status: "Active" | "Inactive";
}


/** Organization configuration (organization-settings.html) */
export interface OrganizationConfig {
  companyName: string;
  email: string;
  phone: string;
  fax: string;
  addressLine1: string;
  addressLine2: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  logo: string;
  darkLogo: string;
  miniLogo: string;
  darkMiniLogo: string;
  favicon: string;
  appleIcon: string;
}

/** Localization configuration (localization-settings.html) */
export interface LocalizationConfig {
  timezone: string;
  startWeekOn: string;
  dateFormat: string;
  timeFormat: string;
  defaultLanguage: string;
  languageSwitcher: boolean;
  currency: string;
  currencySymbol: string;
  currencyPosition: string;
  decimalSeparator: string;
  thousandSeparator: string;
}

/** Prefixes configuration (prefixes-settings.html) */
export interface PrefixesConfig {
  doctor: string;
  patient: string;
  appointment: string;
  staff: string;
  invoice: string;
  bill: string;
  prescription: string;
  payment: string;
}

/** Queue token prefix configuration (queue-token-prefix-settings.html) */
export interface QueueTokenPrefixConfig {
  tokenPrefix: string;
  showTokenPrefixOnDisplay: boolean;
  announceTokenViaVoice: boolean;
  announcementLanguage: string;
}

/** SEO setup configuration (seo-setup-settings.html) */
export interface SeoSetupConfig {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
}

/** Language item (language-settings.html) */
export interface LanguageItem {
  id: string;
  name: string;
  code: string;
  isRtl: boolean;
  isDefault: boolean;
  status: "Active" | "Inactive";
}

/** Maintenance mode configuration (maintenance-mode-settings.html) */
export interface MaintenanceModeConfig {
  image: string;
  description: string;
  isEnabled: boolean;
}

/** Social auth provider item (login-and-register-settings.html) */
export interface SocialAuthProviderItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  clientId?: string;
  clientSecret?: string;
  callbackUrl?: string;
  isEnabled: boolean;
}

/** Preference item (preferences-settings.html) */
export interface PreferenceItem {
  id: string;
  title: string;
  isEnabled: boolean;
}

/** User Profile configuration (profile-settings.html) */
export interface ProfileConfig {
  avatar: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
}

/** Browser/Device session entry for security settings (security-settings.html) */
export interface SecurityDeviceSession {
  id: string;
  deviceName: string;
  lastActive: string;
}

/** Security settings configuration (security-settings.html) */
export interface SecurityConfig {
  twoFactorEnabled: boolean;
  googleAuthEnabled: boolean;
  phoneNumber: string;
  emailAddress: string;
}

/** Account notification preference item (notifications-settings.html) */
export interface AccountNotificationItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

/** Third-party application integration item (integrations-settings.html) */
export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  isEnabled: boolean;
  connectedAccount?: string;
  apiKey?: string;
  clientId?: string;
  webhookUrl?: string;
}
