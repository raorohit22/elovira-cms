/**
 * @file mock-settings-data.ts
 * @description Mock datasets and default configurations for settings features.
 *
 * Provides initial state for:
 * - Sitemaps
 * - Banned IP Addresses
 * - System Backups
 * - Database Backups
 * - Storage Provider configurations (Local and AWS)
 * - Cronjob configurations
 * - System Update details and changelog history
 * - Payment Methods
 * - Bank Accounts
 * - Tax Rates
 * - Currencies
 *
 * @module features/settings/data/mock-settings-data
 */

import type {
  SitemapItem,
  BanIpItem,
  BackupItem,
  StorageConfig,
  CronjobConfig,
  SystemUpdateInfo,
  PaymentMethodItem,
  BankAccountItem,
  TaxRateItem,
  CurrencyItem,
  EmailProviderItem,
  EmailTemplateItem,
  SmsGatewayItem,
  SmsTemplateItem,
  GdprCookiesConfig,
  InvoiceConfig,
  InvoiceTemplateItem,
  SignatureItem,
  CustomFieldItem,
  AppointmentSettingsConfig,
  WorkingHoursConfig,
  CancellationReasonItem,
  OrganizationConfig,
  LocalizationConfig,
  PrefixesConfig,
  QueueTokenPrefixConfig,
  SeoSetupConfig,
  LanguageItem,
  MaintenanceModeConfig,
  SocialAuthProviderItem,
  PreferenceItem,
  ProfileConfig,
  SecurityDeviceSession,
  SecurityConfig,
  AccountNotificationItem,
  IntegrationItem,
} from "../types/settings";

/** Initial sitemaps list */
export const INITIAL_SITEMAPS: SitemapItem[] = [
  {
    id: "site-1",
    url: "https://localhost/Preclinic",
    filename: "sitemap18725604.xml",
    lastGenerated: "30 Apr 2025",
    pagesCount: 128,
  },
  {
    id: "site-2",
    url: "https://localhost/Preclinic/doctors",
    filename: "sitemap_doctors_2025.xml",
    lastGenerated: "22 Apr 2025",
    pagesCount: 45,
  },
  {
    id: "site-3",
    url: "https://localhost/Preclinic/services",
    filename: "sitemap_services_2025.xml",
    lastGenerated: "15 Apr 2025",
    pagesCount: 32,
  },
];

/** Initial banned IP addresses */
export const INITIAL_BANNED_IPS: BanIpItem[] = [
  {
    id: "ban-1",
    ipAddress: "211.11.0.25",
    reason: "You can get on-demand services in order to find a nearby service.",
    createdOn: "30 Apr 2025",
  },
  {
    id: "ban-2",
    ipAddress: "211.03.0.11",
    reason: "Extract pricing information at inventory levels.",
    createdOn: "15 Apr 2025",
  },
  {
    id: "ban-3",
    ipAddress: "211.24.0.17",
    reason: "Fetching data for competitors to gain competitive advantage.",
    createdOn: "02 Apr 2025",
  },
  {
    id: "ban-4",
    ipAddress: "211.45.0.32",
    reason: "Repeated unauthorized authentication attempts detected by rate limiter.",
    createdOn: "27 Mar 2025",
  },
  {
    id: "ban-5",
    ipAddress: "211.55.0.45",
    reason: "Automated scraping of patient public directory records.",
    createdOn: "14 Mar 2025",
  },
];

/** Initial system file backups */
export const INITIAL_SYSTEM_BACKUPS: BackupItem[] = [
  {
    id: "sys-1",
    name: "system_backup_20250430.zip",
    size: "142.8 MB",
    createdOn: "30 Apr 2025",
  },
  {
    id: "sys-2",
    name: "invoice_records_backup_2024.txt",
    size: "48.2 MB",
    createdOn: "15 Apr 2025",
  },
  {
    id: "sys-3",
    name: "lab_transactions_2024.txt",
    size: "64.5 MB",
    createdOn: "02 Apr 2025",
  },
  {
    id: "sys-4",
    name: "payment_transactions_2024.txt",
    size: "82.1 MB",
    createdOn: "27 Mar 2025",
  },
];

/** Initial database backups */
export const INITIAL_DATABASE_BACKUPS: BackupItem[] = [
  {
    id: "db-1",
    name: "db_preclinic_v8_20250430.sql",
    size: "18.4 MB",
    createdOn: "30 Apr 2025",
  },
  {
    id: "db-2",
    name: "db_patients_dump_20250415.sql",
    size: "12.2 MB",
    createdOn: "15 Apr 2025",
  },
  {
    id: "db-3",
    name: "db_appointments_20250402.sql",
    size: "8.7 MB",
    createdOn: "02 Apr 2025",
  },
  {
    id: "db-4",
    name: "db_billing_ledger_20250327.sql",
    size: "15.9 MB",
    createdOn: "27 Mar 2025",
  },
];

/** Initial storage configuration */
export const INITIAL_STORAGE_CONFIG: StorageConfig = {
  localStorageEnabled: true,
  awsEnabled: true,
  awsAccessKey: "AKIAIOSFODNN7EXAMPLE",
  awsSecretKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  awsBucket: "preclinic-patient-records",
  awsRegion: "us-east-1",
};

/** Initial cronjob configuration */
export const INITIAL_CRONJOB_CONFIG: CronjobConfig = {
  cronLink: "https://preclinic.dreamstechnologies.com/cron/scheduler",
  executionInterval: "1 Day, 1 Hour",
  lastRun: "Today, 04:00 AM",
  nextRun: "Tomorrow, 04:00 AM",
  status: "Active",
};

/** Initial system update info */
export const INITIAL_SYSTEM_UPDATE_INFO: SystemUpdateInfo = {
  currentVersion: "8.0",
  latestVersion: "8.0",
  lastChecked: "Today 10:30 AM",
  isUpToDate: true,
  purchaseKey: "PRECLINIC-XXXXX-YYYYY-ZZZZZ-2026",
  userName: "Dreams Technologies Admin",
  changelog: [
    {
      version: "Version 8.0",
      date: "25 Apr 2025",
      notes: [
        "Enhanced security modules with dynamic two-factor biometric hooks.",
        "Refactored Appointment Scheduler for high concurrency multi-clinic load.",
        "Optimized patient health record queries and database indexing.",
        "Added granular audit logging for administrative actions.",
      ],
    },
    {
      version: "Version 7.5",
      date: "10 Feb 2025",
      notes: [
        "Added AWS S3 secure cloud storage integration.",
        "Implemented real-time cronjob scheduler monitor.",
        "Updated IP ban firewall with automatic brute force prevention.",
        "Improved responsive navigation sidebar styling.",
      ],
    },
  ],
};

/** Initial Payment Methods list matching payment-methods-settings.html */
export const INITIAL_PAYMENT_METHODS: PaymentMethodItem[] = [
  { id: "pm-1", name: "Cash", createdOn: "30 Apr 2025", status: "Active" },
  { id: "pm-2", name: "Cheque", createdOn: "15 Apr 2025", status: "Active" },
  { id: "pm-3", name: "Debit Card", createdOn: "02 Apr 2025", status: "Active" },
  { id: "pm-4", name: "Direct Deposit", createdOn: "27 Mar 2025", status: "Active" },
  { id: "pm-5", name: "Gift Voucher", createdOn: "12 Mar 2025", status: "Active" },
  { id: "pm-6", name: "Master Card", createdOn: "12 Mar 2025", status: "Active" },
  { id: "pm-7", name: "Visa", createdOn: "05 Mar 2025", status: "Inactive" },
];

/** Initial Bank Accounts list matching bank-accounts-settings.html */
export const INITIAL_BANK_ACCOUNTS: BankAccountItem[] = [
  {
    id: "ba-1",
    accountHolderName: "Andrew Simons",
    bankName: "JPM",
    branch: "New York",
    accountNumber: "9471 8424 1832",
    abaNumber: "021000021",
    status: "Active",
  },
  {
    id: "ba-2",
    accountHolderName: "David Martin",
    bankName: "Citi",
    branch: "Chicago",
    accountNumber: "8424 9471 1832",
    abaNumber: "021000089",
    status: "Active",
  },
  {
    id: "ba-3",
    accountHolderName: "Sarah Connor",
    bankName: "Wells Fargo",
    branch: "Los Angeles",
    accountNumber: "1832 9471 8424",
    abaNumber: "121000244",
    status: "Active",
  },
  {
    id: "ba-4",
    accountHolderName: "Michael Scott",
    bankName: "Chase",
    branch: "Scranton",
    accountNumber: "5521 3341 9912",
    abaNumber: "021000033",
    status: "Inactive",
  },
];

/** Initial Tax Rates list matching tax-rates-settings.html */
export const INITIAL_TAX_RATES: TaxRateItem[] = [
  { id: "tr-1", name: "VAT", rate: "10%", createdOn: "30 Apr 2025", status: "Active" },
  { id: "tr-2", name: "GST", rate: "18%", createdOn: "15 Apr 2025", status: "Active" },
  { id: "tr-3", name: "Service Tax", rate: "5%", createdOn: "02 Apr 2025", status: "Active" },
  { id: "tr-4", name: "CGST", rate: "9%", createdOn: "27 Mar 2025", status: "Active" },
  { id: "tr-5", name: "SGST", rate: "9%", createdOn: "05 Mar 2025", status: "Active" },
];

/** Initial Currencies list matching currencies-settings.html */
export const INITIAL_CURRENCIES: CurrencyItem[] = [
  {
    id: "curr-1",
    name: "Dollar",
    code: "USD",
    symbol: "$",
    exchangeRate: "01",
    isDefault: true,
    status: "Active",
  },
  {
    id: "curr-2",
    name: "Rupee",
    code: "INR",
    symbol: "₹",
    exchangeRate: "86.62",
    isDefault: false,
    status: "Active",
  },
  {
    id: "curr-3",
    name: "Pound",
    code: "GBP",
    symbol: "£",
    exchangeRate: "0.81",
    isDefault: false,
    status: "Active",
  },
  {
    id: "curr-4",
    name: "Euro",
    code: "EUR",
    symbol: "€",
    exchangeRate: "0.96",
    isDefault: false,
    status: "Active",
  },
  {
    id: "curr-5",
    name: "Dirham",
    code: "AED",
    symbol: "د.إ",
    exchangeRate: "3.67",
    isDefault: false,
    status: "Active",
  },
];

/** Email providers for email-settings page */
export const INITIAL_EMAIL_PROVIDERS: EmailProviderItem[] = [
  {
    id: "ep-1",
    name: "PHP Mailer",
    description: "Used to send emails safely and easily via PHP code from a web server.",
    icon: "php-mailer",
    isEnabled: true,
  },
  {
    id: "ep-2",
    name: "SMTP",
    description: "SMTP is used to send, relay or forward messages from a mail client.",
    icon: "smtp",
    isEnabled: true,
  },
  {
    id: "ep-3",
    name: "Send Grid",
    description: "Cloud-based email marketing tool that assists marketers and developers.",
    icon: "send-grid",
    isEnabled: true,
  },
];

/** Email templates matching email-templates-settings.html */
export const INITIAL_EMAIL_TEMPLATES: EmailTemplateItem[] = [
  { id: "et-1", templateName: "Welcome Email", createdOn: "30 Apr 2025", status: "Active" },
  { id: "et-2", templateName: "Appointment Confirmation", createdOn: "15 Apr 2025", status: "Active" },
  { id: "et-3", templateName: "Appointment Reminder", createdOn: "02 Apr 2025", status: "Active" },
  { id: "et-4", templateName: "Appointment Rescheduled", createdOn: "27 Mar 2025", status: "Active" },
  { id: "et-5", templateName: "Appointment Cancelled", createdOn: "12 Mar 2025", status: "Active" },
  { id: "et-6", templateName: "Test Result Notification", createdOn: "05 Mar 2025", status: "Inactive" },
];

/** SMS gateway providers matching sms-gateways-settings.html */
export const INITIAL_SMS_GATEWAYS: SmsGatewayItem[] = [
  {
    id: "sg-1",
    name: "Nexmo",
    description: "Enables seamless communication through SMS, voice, and APIs.",
    icon: "nexmo",
    connectionStatus: "Connected",
    isEnabled: true,
  },
  {
    id: "sg-2",
    name: "2Factor",
    description: "2Factor offers simple SMS integration API and sample code to send SMS.",
    icon: "2factor",
    connectionStatus: "Connected",
    isEnabled: true,
  },
  {
    id: "sg-3",
    name: "Twilio",
    description: "Twilio provides APIs for messaging, voice, and video integration.",
    icon: "twilio",
    connectionStatus: "Not Connected",
    isEnabled: true,
  },
];

/** SMS templates matching sms-templates-settings.html */
export const INITIAL_SMS_TEMPLATES: SmsTemplateItem[] = [
  { id: "st-1", templateName: "Appointment Confirmation", createdOn: "30 Apr 2025", status: "Active" },
  { id: "st-2", templateName: "Appointment Reminder", createdOn: "15 Apr 2025", status: "Active" },
  { id: "st-3", templateName: "Appointment Rescheduled", createdOn: "02 Apr 2025", status: "Active" },
  { id: "st-4", templateName: "Appointment Cancellation", createdOn: "27 Mar 2025", status: "Active" },
  { id: "st-5", templateName: "Test Results Notification", createdOn: "12 Mar 2025", status: "Active" },
  { id: "st-6", templateName: "Follow-Up Reminder", createdOn: "05 Mar 2025", status: "Inactive" },
];

/** GDPR cookies defaults matching gdpr-cookies-settings.html */
export const INITIAL_GDPR_COOKIES_CONFIG: GdprCookiesConfig = {
  cookiesPosition: "Select",
  agreeButtonText: "",
  declineButtonText: "",
  showDeclineButton: true,
  linksForCookiesPage: "",
  cookiesContentText: "",
};


/** Initial invoice configuration matching invoice-settings.html */
export const INITIAL_INVOICE_CONFIG: InvoiceConfig = {
  invoiceImage: "",
  invoicePrefix: "INV-",
  invoiceRoundoff: "Mar 18 2025",
  roundoffEnabled: true,
  showCompanyDetails: true,
  invoiceTerms: "Payment is due within 30 days from date of invoice. Late payments are subject to a 1.5% monthly finance charge.",
};

/** Initial invoice templates gallery matching invoice-templates-settings.html */
export const INITIAL_INVOICE_TEMPLATES: InvoiceTemplateItem[] = [
  {
    id: "inv-tmpl-1",
    title: "General Invoice 1",
    thumbnail: "/assets/img/invoice/invoice-template-01.jpg",
    fullImage: "/assets/img/invoice/invoice-template-img-01.jpg",
    isStarred: true,
  },
  {
    id: "inv-tmpl-2",
    title: "General Invoice 2",
    thumbnail: "/assets/img/invoice/invoice-template-02.jpg",
    fullImage: "/assets/img/invoice/invoice-template-img-02.jpg",
    isStarred: false,
  },
  {
    id: "inv-tmpl-3",
    title: "General Invoice 3",
    thumbnail: "/assets/img/invoice/invoice-template-03.jpg",
    fullImage: "/assets/img/invoice/invoice-template-img-03.jpg",
    isStarred: false,
  },
  {
    id: "inv-tmpl-4",
    title: "General Invoice 4",
    thumbnail: "/assets/img/invoice/invoice-template-04.jpg",
    fullImage: "/assets/img/invoice/invoice-template-img-04.jpg",
    isStarred: false,
  },
];

/** Initial signatures list matching signatures-settings.html */
export const INITIAL_SIGNATURES: SignatureItem[] = [
  {
    id: "sig-1",
    name: "Samuel Donatte",
    image: "/assets/img/icons/signature-01.svg",
    isDefault: true,
    status: "Active",
  },
  {
    id: "sig-2",
    name: "Michael Smith",
    image: "/assets/img/icons/signature-02.svg",
    isDefault: false,
    status: "Active",
  },
  {
    id: "sig-3",
    name: "Alberto Alleo",
    image: "/assets/img/icons/signature-03.svg",
    isDefault: false,
    status: "Active",
  },
  {
    id: "sig-4",
    name: "Ernesto Janetts",
    image: "/assets/img/icons/signature-04.svg",
    isDefault: false,
    status: "Inactive",
  },
];

/** Initial custom fields list matching custom-fields-settings.html */
export const INITIAL_CUSTOM_FIELDS: CustomFieldItem[] = [
  {
    id: "cf-1",
    module: "Patient",
    label: "Preferred Language",
    type: "Select",
    defaultValue: "English",
    isRequired: true,
    status: "Active",
  },
  {
    id: "cf-2",
    module: "Staff",
    label: "Job Type",
    type: "Text",
    defaultValue: "Full Time",
    isRequired: true,
    status: "Active",
  },
  {
    id: "cf-3",
    module: "Appointment",
    label: "Referral Source",
    type: "Select",
    defaultValue: "Doctor Referral",
    isRequired: false,
    status: "Active",
  },
  {
    id: "cf-4",
    module: "Billing",
    label: "Insurance Policy ID",
    type: "Text",
    defaultValue: "POL-0000",
    isRequired: false,
    status: "Inactive",
  },
];


/** Initial appointment reminder settings matching appointment-settings.html */
export const INITIAL_APPOINTMENT_SETTINGS: AppointmentSettingsConfig = {
  autoNotifyUpcoming: true,
  weekendRemindersOnFriday: false,
  autoCancelOnNoOrCancel: true,
  automaticReminders: [
    {
      id: "ar-1",
      type: "Email",
      template: "Appointment Reminder",
      daysBefore: "01",
    },
    {
      id: "ar-2",
      type: "SMS",
      template: "Appointment Reminder",
      daysBefore: "02",
    },
  ],
  smsReminderTemplate: "Appointment Reminder",
  emailReminderTemplate: "Appointment Reminder",
  sendReminderOnNewBooking: true,
  bookingReminderType: "Email",
  bookingReminderTemplate: "Appointment Confirmation",
};

/** Initial working hours config matching working-hours-settings.html */
export const INITIAL_WORKING_HOURS_CONFIG: WorkingHoursConfig = {
  productiveTime: "08:00",
  workingDays: [
    { day: "Monday", isEnabled: true, startTime: "09:30 AM", endTime: "06:30 PM" },
    { day: "Tuesday", isEnabled: true, startTime: "09:30 AM", endTime: "06:30 PM" },
    { day: "Wednesday", isEnabled: true, startTime: "09:30 AM", endTime: "06:30 PM" },
    { day: "Thursday", isEnabled: true, startTime: "09:30 AM", endTime: "06:30 PM" },
    { day: "Friday", isEnabled: true, startTime: "09:30 AM", endTime: "06:30 PM" },
    { day: "Saturday", isEnabled: false, startTime: "09:30 AM", endTime: "06:30 PM" },
    { day: "Sunday", isEnabled: false, startTime: "09:30 AM", endTime: "06:30 PM" },
  ],
  breakHours: [
    { id: "bh-1", title: "Morning Break", startTime: "10:30 AM", endTime: "11:00 AM" },
    { id: "bh-2", title: "Evening Tea", startTime: "04:30 PM", endTime: "05:00 PM" },
  ],
  lunchDuration: "45 Mins",
  lunchTime: "01:00 PM",
};

/** Initial cancellation reasons matching cancellation-reason-settings.html */
export const INITIAL_CANCELLATION_REASONS: CancellationReasonItem[] = [
  { id: "cr-1", reason: "Personal Emergency", createdOn: "30 Apr 2025", isRequired: true, status: "Active" },
  { id: "cr-2", reason: "Feeling Better", createdOn: "15 Apr 2025", isRequired: true, status: "Active" },
  { id: "cr-3", reason: "Transportation Issues", createdOn: "02 Apr 2025", isRequired: true, status: "Active" },
  { id: "cr-4", reason: "Booked by Mistake", createdOn: "27 Mar 2025", isRequired: false, status: "Active" },
  { id: "cr-5", reason: "Forgot Appointment", createdOn: "25 Jan 2025", isRequired: false, status: "Inactive" },
];


/** Initial organization configuration matching organization-settings.html */
export const INITIAL_ORGANIZATION_CONFIG: OrganizationConfig = {
  companyName: "Preclinic Healthcare Systems Ltd.",
  email: "admin@preclinic.com",
  phone: "+1 845 294 1823",
  fax: "+1 845 294 1824",
  addressLine1: "3834 Highland View Drive",
  addressLine2: "Suite 400",
  country: "USA",
  state: "California",
  city: "Sacramento",
  postalCode: "95814",
  logo: "/assets/img/logo.svg",
  darkLogo: "/assets/img/logo-white.svg",
  miniLogo: "/assets/img/logo-small.svg",
  darkMiniLogo: "/assets/img/logo-small.svg",
  favicon: "/assets/img/logo-small.svg",
  appleIcon: "/assets/img/logo-small.svg",
};

/** Initial localization configuration matching localization-settings.html */
export const INITIAL_LOCALIZATION_CONFIG: LocalizationConfig = {
  timezone: "(+5:30) GMT",
  startWeekOn: "Monday",
  dateFormat: "18 Mar 2025",
  timeFormat: "12 hrs",
  defaultLanguage: "English",
  languageSwitcher: true,
  currency: "USD",
  currencySymbol: "$",
  currencyPosition: "Prefix",
  decimalSeparator: ".",
  thousandSeparator: ",",
};

/** Initial prefixes configuration matching prefixes-settings.html */
export const INITIAL_PREFIXES_CONFIG: PrefixesConfig = {
  doctor: "DOC -",
  patient: "PNT -",
  appointment: "APT -",
  staff: "STF -",
  invoice: "INV -",
  bill: "BIL -",
  prescription: "RX -",
  payment: "PMT -",
};

/** Initial queue token prefix configuration matching queue-token-prefix-settings.html */
export const INITIAL_QUEUE_TOKEN_CONFIG: QueueTokenPrefixConfig = {
  tokenPrefix: "TKN -",
  showTokenPrefixOnDisplay: true,
  announceTokenViaVoice: true,
  announcementLanguage: "English",
};

/** Initial SEO setup configuration matching seo-setup-settings.html */
export const INITIAL_SEO_CONFIG: SeoSetupConfig = {
  metaTitle: "Elovira - Clinical Management System Admin Dashboard",
  metaDescription: "Comprehensive clinical management system for clinics, doctors, patients, appointments, billing, and lab records.",
  keywords: "Admin, Clinic, Management, Medical, Clinical Management System, Doctor, Healthcare",
  ogTitle: "Elovira - Clinical Management System Dashboard",
  ogDescription: "Enterprise EHR and Clinic Management platform with real-time patient queue, scheduling, and billing.",
  ogImage: "",
};

/** Initial languages list matching language-settings.html */
export const INITIAL_LANGUAGES: LanguageItem[] = [
  { id: "lang-1", name: "English", code: "en", isRtl: false, isDefault: true, status: "Active" },
  { id: "lang-2", name: "Arabic", code: "ar", isRtl: true, isDefault: false, status: "Active" },
  { id: "lang-3", name: "French", code: "fr", isRtl: false, isDefault: false, status: "Active" },
  { id: "lang-4", name: "German", code: "de", isRtl: false, isDefault: false, status: "Active" },
  { id: "lang-5", name: "Spanish", code: "es", isRtl: false, isDefault: false, status: "Active" },
  { id: "lang-6", name: "Hindi", code: "hi", isRtl: false, isDefault: false, status: "Inactive" },
];

/** Initial maintenance mode configuration matching maintenance-mode-settings.html */
export const INITIAL_MAINTENANCE_CONFIG: MaintenanceModeConfig = {
  image: "",
  description: "We are currently performing scheduled maintenance to upgrade our clinical data infrastructure. We will be back online shortly.",
  isEnabled: false,
};

/** Initial social auth providers matching login-and-register-settings.html */
export const INITIAL_SOCIAL_AUTH_PROVIDERS: SocialAuthProviderItem[] = [
  {
    id: "sp-1",
    name: "Google",
    description: "Streamline your access using your Google account for secure and efficient login.",
    icon: "google",
    clientId: "preclinic-google-client-id-xxxx",
    clientSecret: "••••••••••••••••••••••••",
    callbackUrl: "https://preclinic.com/auth/google/callback",
    isEnabled: true,
  },
  {
    id: "sp-2",
    name: "Facebook",
    description: "Quickly log in or register using your Facebook account, manage operations securely.",
    icon: "facebook",
    clientId: "preclinic-fb-client-id-xxxx",
    clientSecret: "••••••••••••••••••••••••",
    callbackUrl: "https://preclinic.com/auth/facebook/callback",
    isEnabled: true,
  },
  {
    id: "sp-3",
    name: "Apple",
    description: "Allows users to sign in using their Apple ID, offering secure and privacy-first access.",
    icon: "apple",
    clientId: "preclinic-apple-client-id-xxxx",
    clientSecret: "••••••••••••••••••••••••",
    callbackUrl: "https://preclinic.com/auth/apple/callback",
    isEnabled: true,
  },
  {
    id: "sp-4",
    name: "SSO (SAML / OAuth)",
    description: "Enables users to access multiple applications or systems with one set of login credentials.",
    icon: "sso",
    clientId: "preclinic-sso-client-id-xxxx",
    clientSecret: "••••••••••••••••••••••••",
    callbackUrl: "https://preclinic.com/auth/sso/callback",
    isEnabled: true,
  },
];

/** Initial preferences list matching preferences-settings.html */
export const INITIAL_PREFERENCES: PreferenceItem[] = [
  { id: "pref-1", title: "Doctors", isEnabled: true },
  { id: "pref-2", title: "Patients", isEnabled: true },
  { id: "pref-3", title: "Appointments", isEnabled: true },
  { id: "pref-4", title: "Locations", isEnabled: true },
  { id: "pref-5", title: "Visits", isEnabled: true },
  { id: "pref-6", title: "Services", isEnabled: true },
  { id: "pref-7", title: "Designations", isEnabled: true },
  { id: "pref-8", title: "Departments", isEnabled: true },
  { id: "pref-9", title: "Activities", isEnabled: true },
  { id: "pref-10", title: "Invoices", isEnabled: true },
  { id: "pref-11", title: "Payments", isEnabled: true },
  { id: "pref-12", title: "Assets", isEnabled: true },
  { id: "pref-13", title: "Messages", isEnabled: true },
  { id: "pref-14", title: "Notifications", isEnabled: true },
  { id: "pref-15", title: "Tasks", isEnabled: true },
  { id: "pref-16", title: "Users", isEnabled: true },
  { id: "pref-17", title: "Roles & Permissions", isEnabled: true },
  { id: "pref-18", title: "Inventory Management", isEnabled: false },
];

/** Initial profile configuration matching profile-settings.html */
export const INITIAL_PROFILE_CONFIG: ProfileConfig = {
  avatar: "/assets/img/users/user-08.jpg",
  firstName: "Brian",
  lastName: "Johnson",
  email: "brianjohnson@example.com",
  phone: "+1 555-019-2834",
  addressLine1: "123 Medical Center Blvd",
  addressLine2: "Suite 400",
  country: "USA",
  state: "California",
  city: "Los Angeles",
  pincode: "90001",
};

/** Initial device sessions matching security-settings.html */
export const INITIAL_DEVICE_SESSIONS: SecurityDeviceSession[] = [
  { id: "dev-1", deviceName: "Chrome - Windows", lastActive: "30 Apr 2025, 11:15 AM" },
  { id: "dev-2", deviceName: "Safari Macos", lastActive: "30 Apr 2025, 11:15 AM" },
  { id: "dev-3", deviceName: "Chrome - Windows", lastActive: "30 Apr 2025, 11:15 AM" },
  { id: "dev-4", deviceName: "Chrome - Windows", lastActive: "19 Mar 2025, 02:50 PM" },
  { id: "dev-5", deviceName: "Firefox Windows", lastActive: "20 Feb 2025, 06:20 PM" },
  { id: "dev-6", deviceName: "Chrome - Windows", lastActive: "18 Jan 2025, 03:15 PM" },
  { id: "dev-7", deviceName: "Safari Macos", lastActive: "02 Jan 2025, 09:30 AM" },
  { id: "dev-8", deviceName: "Firefox Windows", lastActive: "28 Dec 2024, 05:40 PM" },
];

/** Initial security configuration matching security-settings.html */
export const INITIAL_SECURITY_CONFIG: SecurityConfig = {
  twoFactorEnabled: true,
  googleAuthEnabled: true,
  phoneNumber: "+1 555-019-2834",
  emailAddress: "brianjohnson@example.com",
};

/** Initial notifications matching notifications-settings.html */
export const INITIAL_ACCOUNT_NOTIFICATIONS: AccountNotificationItem[] = [
  {
    id: "notif-1",
    title: "New Appointment Booking",
    description: "Alert when an appointment is booked",
    icon: "calendar-time",
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "notif-2",
    title: "Appointment Cancellation",
    description: "Alert if a appointment is cancel",
    icon: "calendar-x",
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "notif-3",
    title: "Lab Report Ready",
    description: "Notify when test reports are available",
    icon: "file-text",
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "notif-4",
    title: "Follow-up Reminders",
    description: "Scheduled follow-ups from doctors",
    icon: "activity-heartbeat",
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "notif-5",
    title: "Billing/Invoice Notification",
    description: "Notify when a new bill or invoice is generated",
    icon: "file-dollar",
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "notif-6",
    title: "System Alerts",
    description: "Login attempts, data changes, or system updates.",
    icon: "alert-octagon",
    email: true,
    sms: true,
    inApp: true,
  },
];

/** Initial integrations matching integrations-settings.html */
export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "int-1",
    name: "Gmail",
    description: "Send invoices, payment reminders and customer communication directly",
    icon: "mail-icon",
    isEnabled: true,
    connectedAccount: "admin@preclinic.com",
  },
  {
    id: "int-2",
    name: "Google Calendar",
    description: "Automatically schedule invoice due dates and set up payment follow-up.",
    icon: "calender-icon",
    isEnabled: true,
    connectedAccount: "preclinic-appointments@calendar.google.com",
  },
];
