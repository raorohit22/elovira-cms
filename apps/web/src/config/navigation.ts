import { 
  LayoutDashboard, AppWindow,
  UserPlus, HeartHandshake, CalendarCheck, ListOrdered, MapPin, UserCog, ShieldCheck, Database, Activity, MessageSquare,
  Microscope,
  Pill, Package,
  Users, Building, BadgeInfo, UserCheck, UserMinus, Home, Coins,
  CreditCard, Banknote, FileText, Wallet, ArrowRightLeft, Shield,
  User, FileBarChart,
  Files, PenTool, Map, MessageCircle, HelpCircle,
  Mail, Ticket, Megaphone, Mailbox,
  Play, UserCircle, Image, History, Tag, Sparkles, Settings2, FileClock,
  LogIn, FileEdit, Lock, RotateCcw, MailCheck, ShieldAlert, LockKeyhole, AlertCircle,
  Cog, Globe, Building2, MonitorSmartphone, Monitor, DollarSign, Settings,
  Clock, CalendarX, Star, Stethoscope, HeartPulse, Bot, Receipt, ShoppingCart, AlertTriangle
} from 'lucide-react';

export interface NavItem {
  title: string;
  path?: string;
  icon?: any;
  children?: NavItem[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const SIDEBAR_NAVIGATION: NavGroup[] = [
  {
    label: 'Main Menu',
    items: [
      {
        title: 'Dashboard', icon: LayoutDashboard,
        children: [
          { title: 'Admin Dashboard', path: '/' },
          { title: 'Doctor Dashboard', path: '/doctor-dashboard' },
          { title: 'Patient Dashboard', path: '/patient-dashboard' },
          { title: 'Pharmacist Dashboard', path: '/pharmacist-dashboard' },
          { title: 'Nurse Dashboard', path: '/nurse-dashboard' },
          { title: 'Receptionist Dashboard', path: '/receptionist-dashboard' },
        ]
      },
      {
        title: 'Applications', icon: AppWindow,
        children: [
          { title: 'Chat', path: '/applications/chat' },
          { 
            title: 'Calls', 
            children: [
              { title: 'Voice Call', path: '/voice-call' },
              { title: 'Video Call', path: '/video-call' },
              { title: 'Outgoing Call', path: '/outgoing-call' },
              { title: 'Incoming Call', path: '/incoming-call' },
              { title: 'Call History', path: '/call-history' },
            ]
          },
          { title: 'Calendar', path: '/applications/calendar' },
          { title: 'Contacts', path: '/applications/contacts' },
          { title: 'Email', path: '/applications/email' },
          { 
            title: 'Invoices', 
            children: [
              { title: 'Invoices', path: '/applications/invoices' },
              { title: 'Invoice Details', path: '/applications/invoices/invoice-details' },
            ]
          },
          { title: 'To Do', path: '/applications/todo' },
          { title: 'Notes', path: '/applications/notes' },
          { title: 'Kanban Board', path: '/applications/kanban' },
          { title: 'File Manager', path: '/applications/file-manager' },
          { title: 'Social Feed', path: '/applications/social-feed' },
          { title: 'Search Result', path: '/applications/search-list' },
        ]
      },
    ]
  },
  {
    label: 'Clinic',
    items: [
      {
        title: 'Doctors', icon: UserPlus,
        children: [
          { title: 'Doctors', path: '/clinic/doctors' },
          { title: 'Doctor Details', path: '/clinic/doctors/doctor-details' },
          { title: 'Add Doctor', path: '/clinic/doctors/add-doctor' },
          { title: 'Doctor Schedule', path: '/clinic/doctors/doctor-schedule' },
        ]
      },
      {
        title: 'Patients', icon: HeartHandshake,
        children: [
          { title: 'Patients', path: '/clinic/patients' },
          { title: 'Patient Details', path: '/clinic/patients/patient-details' },
          { title: 'Create Patient', path: '/clinic/patients/create-patient' },
        ]
      },
      {
        title: 'Appointments', icon: CalendarCheck,
        children: [
          { title: 'Appointments', path: '/receptionist-appointments' },
          { title: 'New Appointment', path: '/receptionist-new-appointment' },
          { title: 'Calendar', path: '/receptionist-appointment-calendar' },
          { title: 'Kanban View', path: '/applications/kanban' },
          { title: 'Appointment Requests', path: '/receptionist-appointment-requests' },
        ]
      },
      {
        title: 'Queue Management', icon: ListOrdered,
        children: [
          { title: 'Live Queue', path: '/receptionist-queue-live' },
          {
            title: 'Token Management',
            children: [
              { title: 'Generate Token', path: '/receptionist-queue-generate-token' },
              { title: 'Token Display Board', path: '/receptionist-queue-live' },
            ]
          },
          { title: 'Waiting List', path: '/receptionist-queue-waiting-list' },
          { title: 'Queue Analytics', path: '/receptionist-dashboard' },
          {
            title: 'Queue Settings',
            children: [
              { title: 'Token Prefix', path: '/queue-token-prefix-settings' },
              { title: 'Max Que Limit', path: '/receptionist-queue-preferences' },
              { title: 'Auto Assign Rules', path: '/receptionist-queue-preferences' },
            ]
          }
        ]
      },
      { title: 'Locations', icon: MapPin, path: '/clinic/locations' },
      { title: 'Services', icon: UserCog, path: '/clinic/services' },
      { title: 'Service Packages', icon: Package, path: '/clinic/packages' },
      { title: 'Specializations', icon: ShieldCheck, path: '/clinic/specializations' },
      { title: 'Assets', icon: Database, path: '/clinic/assets' },
      { title: 'Activities', icon: Activity, path: '/appointment-report' },
      { title: 'Messages', icon: MessageSquare, path: '/receptionist-messages' },
    ]
  },
  {
    label: 'Clinical System',
    items: [
      {
        title: 'Lab & Diagnostics', icon: Microscope,
        children: [
          { title: 'Lab Tests', path: '/clinical/lab-tests' },
          { title: 'Reports', path: '/clinical/lab-reports' },
          { title: 'Upload Reports', path: '/clinical/upload-reports' },
          { title: 'Imaging (Radiology)', path: '/clinical/imaging-radiology' },
        ]
      },
      { title: 'Clinical Assessments', icon: ShieldCheck, path: '/clinical/assessments' },
      { title: 'Clinical Insights (CDS)', icon: Sparkles, path: '/clinical/insights' },
      { title: 'Diabetes Care', icon: HeartPulse, path: '/clinical/diabetes-care' },
      { title: 'Medical Camps', icon: MapPin, path: '/clinical/medical-camps' },
    ]
  },
  {
    label: 'Pharmacy & Inventory',
    items: [
      { title: 'Medicines', icon: Pill, path: '/pharmacy/medicines' },
      { 
        title: 'Inventory', icon: Package,
        children: [
          { title: 'Stock Management', path: '/pharmacy/inventory/stock-management' },
          { title: 'Expiry Alerts', path: '/pharmacy/inventory/expiry-alerts' },
          { title: 'Suppliers', path: '/pharmacy/inventory/suppliers' },
          { title: 'Purchase Orders', path: '/pharmacy/inventory/purchase-orders' },
          { title: 'Transfers', path: '/pharmacy/inventory/transfers' },
        ]
      }
    ]
  },
  {
    label: 'HRM',
    items: [
      { title: 'Staffs', icon: Users, path: '/hrm/staffs' },
      { title: 'Departments', icon: Building, path: '/hrm/departments' },
      { title: 'Designation', icon: BadgeInfo, path: '/hrm/designation' },
      { title: 'Attendance', icon: UserCheck, path: '/hrm/attendance' },
      { 
        title: 'Leaves', icon: UserMinus,
        children: [
          { title: 'Leaves', path: '/hrm/leaves' },
          { title: 'Leave Type', path: '/hrm/leaves/types' },
        ]
      },
      { title: 'Holidays', icon: Home, path: '/hrm/holidays' },
      { title: 'Payroll', icon: Coins, path: '/hrm/payroll' },
    ]
  },
  {
    label: 'Finance & Accounts',
    items: [
      { 
        title: 'Expenses', icon: CreditCard,
        children: [
          { title: 'Expenses', path: '/expenses' },
          { title: 'Expense Category', path: '/expense-category' },
        ]
      },
      { title: 'Income', icon: Banknote, path: '/income' },
      { 
        title: 'Invoices', icon: FileText,
        children: [
          { title: 'Invoices', path: '/invoices' },
          { title: 'Invoice Details', path: '/invoices-details' },
        ]
      },
      { title: 'Payments', icon: Wallet, path: '/finance-accounts/payments' },
      { title: 'Transactions', icon: ArrowRightLeft, path: '/finance-accounts/transactions' },
      { title: 'Insurance Claims', icon: Shield, path: '/insurance-claims' },
    ]
  },
  {
    label: 'Administration',
    items: [
      { 
        title: 'Users', icon: User,
        children: [
          { title: 'Roles & Permissions', path: '/roles-and-permissions' },
          { title: 'Delete Account Request', path: '/delete-account-request' },
        ]
      },
      { 
        title: 'Reports', icon: FileBarChart,
        children: [
          { title: 'Income Report', path: '/income-report' },
          { title: 'Expense Report', path: '/expense-report' },
          { title: 'Profit & Loss', path: '/profit-and-loss' },
          { title: 'Appointment Report', path: '/appointment-report' },
          { title: 'Patient Report', path: '/patient-report' },
        ]
      }
    ]
  },
  {
    label: 'Content',
    items: [
      { title: 'Pages', icon: Files, path: '/pages' },
      { 
        title: 'Blogs', icon: PenTool,
        children: [
          { title: 'Add Blog', path: '/add-blog' },
          { title: 'Blogs', path: '/blogs' },
          { title: 'Blog Categories', path: '/blog-categories' },
          { title: 'Blog Comments', path: '/blog-comments' },
        ]
      },
      { 
        title: 'Location', icon: Map,
        children: [
          { title: 'Countries', path: '/countries' },
          { title: 'States', path: '/states' },
          { title: 'Cities', path: '/cities' },
        ]
      },
      { title: 'Testimonials', icon: MessageCircle, path: '/testimonials' },
      { title: 'FAQ', icon: HelpCircle, path: '/faq' },
    ]
  },
  {
    label: 'Support',
    items: [
      { title: 'Contact Messages', icon: Mail, path: '/contact-messages' },
      { title: 'Tickets', icon: Ticket, path: '/tickets' },
      { title: 'Announcements', icon: Megaphone, path: '/announcements' },
      { title: 'Newsletters', icon: Mailbox, path: '/newsletters' },
    ]
  },
  {
    label: 'Pages',
    items: [
      { title: 'Starter', icon: Play, path: '/starter' },
      { title: 'Profile', icon: UserCircle, path: '/profile' },
      { title: 'Gallery', icon: Image, path: '/gallery' },
      { title: 'Timeline', icon: History, path: '/timeline' },
      { title: 'Pricing', icon: Tag, path: '/pricing' },
      { title: 'Coming Soon', icon: Sparkles, path: '/coming-soon' },
      { title: 'Under Maintenance', icon: Settings2, path: '/under-maintenance' },
      { title: 'Privacy Policy', icon: ShieldCheck, path: '/privacy-policy' },
      { title: 'Terms & Conditions', icon: FileClock, path: '/terms-and-conditions' },
    ]
  },
  {
    label: 'Authentication',
    items: [
      { 
        title: 'Login', icon: LogIn,
        children: [
          { title: 'Cover', path: '/login-cover' },
          { title: 'Illustration', path: '/login-illustration' },
          { title: 'Basic', path: '/login-basic' },
        ]
      },
      { 
        title: 'Register', icon: FileEdit,
        children: [
          { title: 'Cover', path: '/register-cover' },
          { title: 'Illustration', path: '/register-illustration' },
          { title: 'Basic', path: '/register-basic' },
        ]
      },
      { 
        title: 'Forgot Password', icon: Lock,
        children: [
          { title: 'Cover', path: '/forgot-password-cover' },
          { title: 'Illustration', path: '/forgot-password-illustration' },
          { title: 'Basic', path: '/forgot-password-basic' },
        ]
      },
      { 
        title: 'Reset Password', icon: RotateCcw,
        children: [
          { title: 'Cover', path: '/reset-password-cover' },
          { title: 'Illustration', path: '/reset-password-illustration' },
          { title: 'Basic', path: '/reset-password-basic' },
        ]
      },
      { 
        title: 'Email Verification', icon: MailCheck,
        children: [
          { title: 'Cover', path: '/email-verification-cover' },
          { title: 'Illustration', path: '/email-verification-illustration' },
          { title: 'Basic', path: '/email-verification-basic' },
        ]
      },
      { 
        title: '2 Step Verification', icon: ShieldAlert,
        children: [
          { title: 'Cover', path: '/two-step-verification-cover' },
          { title: 'Illustration', path: '/two-step-verification-illustration' },
          { title: 'Basic', path: '/two-step-verification-basic' },
        ]
      },
      { title: 'Lock Screen', icon: LockKeyhole, path: '/lock-screen' },
      { 
        title: 'Error Pages', icon: AlertCircle,
        children: [
          { title: '404 Error', path: '/error-404' },
          { title: '500 Error', path: '/error-500' },
        ]
      }
    ]
  },
  {
    label: 'Settings',
    items: [
      { 
        title: 'Account Settings', icon: Cog,
        children: [
          { title: 'Profile', path: '/profile-settings' },
          { title: 'Security', path: '/security-settings' },
          { title: 'Notifications', path: '/notifications-settings' },
          { title: 'Integrations', path: '/integrations-settings' },
        ]
      },
      { 
        title: 'Website Settings', icon: Globe,
        children: [
          { title: 'Organization', path: '/organization-settings' },
          { title: 'Localization', path: '/localization-settings' },
          { title: 'Prefixes', path: '/prefixes-settings' },
          { title: 'SEO Setup', path: '/seo-setup-settings' },
          { title: 'Language', path: '/language-settings' },
          { title: 'Maintenance Mode', path: '/maintenance-mode-settings' },
          { title: 'Login & Register', path: '/login-and-register-settings' },
          { title: 'Preferences', path: '/preferences-settings' },
        ]
      },
      { 
        title: 'Clinic Settings', icon: Building2,
        children: [
          { title: 'Appointment', path: '/appointment-settings' },
          { title: 'Working Hours', path: '/working-hours-settings' },
          { title: 'Cancellation Reason', path: '/cancellation-reason-settings' },
        ]
      },
      { 
        title: 'App Settings', icon: MonitorSmartphone,
        children: [
          { title: 'Invoice Settings', path: '/invoice-settings' },
          { title: 'Invoice Templates', path: '/invoice-templates-settings' },
          { title: 'Signatures', path: '/signatures-settings' },
          { title: 'Custom Fields', path: '/custom-fields-settings' },
        ]
      },
      { 
        title: 'System Settings', icon: Monitor,
        children: [
          { title: 'Email Settings', path: '/email-settings' },
          { title: 'Email Templates', path: '/email-templates-settings' },
          { title: 'SMS Gateways', path: '/sms-gateways-settings' },
          { title: 'SMS Templates', path: '/sms-templates-settings' },
          { title: 'GDPR Cookies', path: '/gdpr-cookies-settings' },
        ]
      },
      { 
        title: 'Finance & Accounts', icon: DollarSign,
        children: [
          { title: 'Payment Methods', path: '/payment-methods-settings' },
          { title: 'Bank Accounts', path: '/bank-accounts-settings' },
          { title: 'Tax Rates', path: '/tax-rates-settings' },
          { title: 'Currencies', path: '/currencies-settings' },
        ]
      },
      { 
        title: 'Other Settings', icon: Settings,
        children: [
          { title: 'Sitemap', path: '/sitemap-settings' },
          { title: 'Clear Cache', path: '/clear-cache-settings' },
          { title: 'Storage', path: '/storage-settings' },
          { title: 'Cronjob', path: '/cronjob-settings' },
          { title: 'Ban IP Address', path: '/ban-ip-address-settings' },
          { title: 'System Backup', path: '/system-backup-settings' },
          { title: 'Database Backup', path: '/database-backup-settings' },
          { title: 'System Update', path: '/system-update' },
        ]
      },
    ]
  },
];

export const DOCTOR_SIDEBAR_NAVIGATION: NavGroup[] = [
  {
    label: 'Main Menu',
    items: [
      {
        title: 'Dashboard',
        path: '/doctor-dashboard',
        icon: LayoutDashboard,
      },
      {
        title: 'Appointments',
        icon: CalendarCheck,
        children: [
          { title: 'Appointments', path: '/doctors-appointments' },
          { title: 'Online Consultations', path: '/online-consultations' },
          { title: 'Appointment Requests', path: '/doctors-appointment-requests' },
        ],
      },
      {
        title: 'My Schedule',
        path: '/doctors-schedules',
        icon: Clock,
      },
      {
        title: 'Prescriptions',
        path: '/doctors-prescriptions',
        icon: Pill,
      },
      {
        title: 'Leave',
        path: '/doctors-leaves',
        icon: CalendarX,
      },
      {
        title: 'Reviews',
        path: '/doctors-reviews',
        icon: Star,
      },
      {
        title: 'Clinical Assessments',
        path: '/clinical/assessments',
        icon: ShieldCheck,
      },
      {
        title: 'Clinical Insights',
        path: '/clinical/insights',
        icon: Sparkles,
      },
      {
        title: 'Diabetes Care',
        path: '/clinical/diabetes-care',
        icon: HeartPulse,
      },
      {
        title: 'Medical Camps',
        path: '/clinical/medical-camps',
        icon: MapPin,
      },
      {
        title: 'Settings',
        icon: Settings,
        children: [
          { title: 'Profile Settings', path: '/doctors-profile-settings' },
          { title: 'Change Password', path: '/doctors-password-settings' },
          { title: 'Notifications', path: '/doctors-notification-settings' },
        ],
      },
    ],
  },
];

const DOCTOR_PATH_PREFIXES = [
  '/doctor-dashboard',
  '/doctors-appointments',
  '/online-consultations',
  '/doctors-appointment-requests',
  '/doctors-schedules',
  '/doctors-prescriptions',
  '/doctors-leaves',
  '/doctors-reviews',
  '/doctors-profile-settings',
  '/doctors-password-settings',
  '/doctors-notification-settings',
];

export function isDoctorRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized.startsWith('/doctor/') || normalized.startsWith('/doctors/')) return true;
  return DOCTOR_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(prefix + '/')
  );
}

export const PATIENT_SIDEBAR_NAVIGATION: NavGroup[] = [
  {
    label: 'Main Menu',
    items: [
      {
        title: 'Dashboard',
        path: '/patient-dashboard',
        icon: LayoutDashboard,
      },
      {
        title: 'Appointments',
        path: '/patient-appointments',
        icon: CalendarCheck,
      },
      {
        title: 'Doctors',
        path: '/patient-doctors',
        icon: Stethoscope,
      },
      {
        title: 'Prescriptions',
        path: '/patient-prescriptions',
        icon: Pill,
      },
      {
        title: 'Invoice',
        path: '/patient-invoices',
        icon: Receipt,
      },
      {
        title: 'Health Tracking',
        icon: HeartPulse,
        children: [
          { title: 'Vitals Dashboard', path: '/patient-vitals-dashboard' },
          { title: 'Reports', path: '/patient-health-reports' },
        ],
      },
      {
        title: 'AI Assistant',
        icon: Bot,
        children: [
          { title: 'Ask Health Questions', path: '/patient-ai-assistant' },
          { title: 'Suggestions', path: '/patient-ai-suggestions' },
        ],
      },
      {
        title: 'Settings',
        icon: Settings,
        children: [
          { title: 'Profile Settings', path: '/patient-profile-settings' },
          { title: 'Change Password', path: '/patient-password-settings' },
          { title: 'Notifications', path: '/patient-notifications-settings' },
        ],
      },
    ],
  },
];

const PATIENT_PATH_PREFIXES = [
  '/patient-dashboard',
  '/patient-appointments',
  '/patient-appointment-details',
  '/patient-doctors',
  '/patient-prescriptions',
  '/patient-prescription-details',
  '/patient-invoices',
  '/patient-invoice-details',
  '/patient-vitals-dashboard',
  '/patient-health-reports',
  '/patient-ai-assistant',
  '/patient-ai-suggestions',
  '/patient-profile-settings',
  '/patient-password-settings',
  '/patient-notifications-settings',
  '/patient-notifications',
];

export function isPatientRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized.startsWith('/patient/')) return true;
  return PATIENT_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(prefix + '/')
  );
}

export const PHARMACIST_SIDEBAR_NAVIGATION: NavGroup[] = [
  {
    label: 'Main Menu',
    items: [
      {
        title: 'Dashboard',
        path: '/pharmacist-dashboard',
        icon: LayoutDashboard,
      },
      {
        title: 'Medicines',
        path: '/pharmacist-medicines',
        icon: Pill,
      },
      {
        title: 'Inventory',
        icon: Package,
        children: [
          { title: 'Stock Management', path: '/pharmacist-stock-management' },
          { title: 'Expiry Alerts', path: '/pharmacist-expiry-alerts' },
          { title: 'Suppliers', path: '/pharmacist-suppliers' },
          { title: 'Purchase Orders', path: '/pharmacist-purchase-orders' },
          { title: 'Transfers', path: '/pharmacist-transfers' },
        ],
      },
      {
        title: 'Orders',
        path: '/pharmacist-orders',
        icon: ShoppingCart,
      },
      {
        title: 'Messages',
        path: '/pharmacist-messages',
        icon: MessageSquare,
      },
      {
        title: 'Settings',
        icon: Settings,
        children: [
          { title: 'Profile Settings', path: '/pharmacist-profile-settings' },
          { title: 'Change Password', path: '/pharmacist-password-settings' },
          { title: 'Prescription Preferences', path: '/pharmacist-prescription-preferences' },
          { title: 'Inventory Preferences', path: '/pharmacist-inventory-preferences' },
          { title: 'Printer Settings', path: '/pharmacist-printer-settings' },
          { title: 'Notifications', path: '/pharmacist-notification-settings' },
          { title: 'Security', path: '/pharmacist-security-settings' },
        ],
      },
    ],
  },
];

const PHARMACIST_PATH_PREFIXES = [
  '/pharmacist-dashboard',
  '/pharmacist-medicines',
  '/pharmacist-stock-management',
  '/pharmacist-expiry-alerts',
  '/pharmacist-suppliers',
  '/pharmacist-purchase-orders',
  '/pharmacist-transfers',
  '/pharmacist-orders',
  '/pharmacist-messages',
  '/pharmacist-profile-settings',
  '/pharmacist-password-settings',
  '/pharmacist-prescription-preferences',
  '/pharmacist-inventory-preferences',
  '/pharmacist-printer-settings',
  '/pharmacist-notification-settings',
  '/pharmacist-security-settings',
];

export function isPharmacistRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized.startsWith('/pharmacist/')) return true;
  return PHARMACIST_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(prefix + '/')
  );
}

export const NURSE_SIDEBAR_NAVIGATION: NavGroup[] = [
  {
    label: 'Main Menu',
    items: [
      {
        title: 'Dashboard',
        path: '/nurse-dashboard',
        icon: LayoutDashboard,
      },
      {
        title: 'Live Queue',
        path: '/nurse-queue-live',
        icon: ListOrdered,
      },
      {
        title: 'Patients',
        path: '/nurse-patients',
        icon: Users,
      },
      {
        title: 'Vitals Monitoring',
        icon: HeartPulse,
        children: [
          { title: 'Heart Rate', path: '/nurse-heart-rate' },
          { title: 'Blood Pressure', path: '/nurse-blood-pressure' },
          { title: 'Oxygen Level', path: '/nurse-oxygen-level' },
        ],
      },
      {
        title: 'Clinical Notes',
        path: '/nurse-clinical-notes',
        icon: FileText,
      },
      {
        title: 'Critical Alerts',
        path: '/nurse-critical-alerts',
        icon: AlertTriangle,
      },
      {
        title: 'Messages',
        path: '/nurse-messages',
        icon: MessageSquare,
      },
      {
        title: 'Settings',
        icon: Settings,
        children: [
          { title: 'Profile Settings', path: '/nurse-profile-settings' },
          { title: 'Change Password', path: '/nurse-password-settings' },
          { title: 'Patient Care Preferences', path: '/nurse-patient-care-preferences' },
          { title: 'Nursing Notes', path: '/nurse-notes-preferences' },
          { title: 'Shift & Task Preferences', path: '/nurse-shift-task-preferences' },
          { title: 'Notifications', path: '/nurse-notification-settings' },
          { title: 'Security', path: '/nurse-security-settings' },
          { title: 'Help & Support', path: '/nurse-help-support' },
          { title: 'Privacy Policy', path: '/nurse-privacy-policy' },
        ],
      },
    ],
  },
];

const NURSE_PATH_PREFIXES = [
  '/nurse-dashboard',
  '/nurse-queue-live',
  '/nurse-patients',
  '/nurse-heart-rate',
  '/nurse-blood-pressure',
  '/nurse-oxygen-level',
  '/nurse-clinical-notes',
  '/nurse-critical-alerts',
  '/nurse-messages',
  '/nurse-profile-settings',
  '/nurse-password-settings',
  '/nurse-patient-care-preferences',
  '/nurse-notes-preferences',
  '/nurse-shift-task-preferences',
  '/nurse-notification-settings',
  '/nurse-security-settings',
  '/nurse-help-support',
  '/nurse-privacy-policy',
];

export function isNurseRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized.startsWith('/nurse/')) return true;
  return NURSE_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(prefix + '/')
  );
}

export const RECEPTIONIST_SIDEBAR_NAVIGATION: NavGroup[] = [
  {
    label: 'Main Menu',
    items: [
      {
        title: 'Dashboard',
        path: '/receptionist-dashboard',
        icon: LayoutDashboard,
      },
      {
        title: 'Appointments',
        icon: CalendarCheck,
        children: [
          { title: 'Appointments', path: '/receptionist-appointments' },
          { title: 'New Appointment', path: '/receptionist-new-appointment' },
          { title: 'Calendar View', path: '/receptionist-appointment-calendar' },
          { title: 'Appointment Requests', path: '/receptionist-appointment-requests' },
        ],
      },
      {
        title: 'Queue Management',
        icon: ListOrdered,
        children: [
          { title: 'Live Queue', path: '/receptionist-queue-live' },
          { title: 'Generate Token', path: '/receptionist-queue-generate-token' },
          { title: 'Waiting List', path: '/receptionist-queue-waiting-list' },
        ],
      },
      {
        title: 'Patients',
        path: '/receptionist-patients',
        icon: Users,
      },
      {
        title: 'Register Patient',
        path: '/receptionist-create-patient',
        icon: UserPlus,
      },
      {
        title: 'Payments',
        path: '/receptionist-payments',
        icon: CreditCard,
      },
      {
        title: 'Messages',
        path: '/receptionist-messages',
        icon: MessageSquare,
      },
      {
        title: 'Settings',
        icon: Settings,
        children: [
          { title: 'Profile Settings', path: '/receptionist-profile-settings' },
          { title: 'Change Password', path: '/receptionist-password-settings' },
          { title: 'Appointment Preferences', path: '/receptionist-appointment-preferences' },
          { title: 'Patient Registration Preferences', path: '/receptionist-registration-preferences' },
          { title: 'Queue Preferences', path: '/receptionist-queue-preferences' },
          { title: 'Printer Settings', path: '/receptionist-printer-settings' },
          { title: 'Notifications', path: '/receptionist-notification-settings' },
          { title: 'Security', path: '/receptionist-security-settings' },
        ],
      },
    ],
  },
];

const RECEPTIONIST_PATH_PREFIXES = [
  '/receptionist-dashboard',
  '/receptionist-appointments',
  '/receptionist-new-appointment',
  '/receptionist-appointment-calendar',
  '/receptionist-appointment-requests',
  '/receptionist-queue-live',
  '/receptionist-queue-generate-token',
  '/receptionist-queue-waiting-list',
  '/receptionist-patients',
  '/receptionist-create-patient',
  '/receptionist-payments',
  '/receptionist-messages',
  '/receptionist-profile-settings',
  '/receptionist-password-settings',
  '/receptionist-appointment-preferences',
  '/receptionist-registration-preferences',
  '/receptionist-queue-preferences',
  '/receptionist-printer-settings',
  '/receptionist-notification-settings',
  '/receptionist-security-settings',
];

export function isReceptionistRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized.startsWith('/receptionist/')) return true;
  return RECEPTIONIST_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(prefix + '/')
  );
}





