import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Clock,
  Stethoscope,
  Pill,
  FlaskConical,
  Receipt,
  Building,
  UserCog,
} from 'lucide-react';

interface NavItem {
  name: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const clinicalNavigation: NavItem[] = [
  { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Patients Directory', to: '/patients', icon: Users },
  { name: 'Appointments', to: '/appointments', icon: CalendarDays },
  { name: 'Live OPD Queue', to: '/opd/queue', icon: Clock },
  { name: 'Clinical Desk', to: '/clinical', icon: Stethoscope },
];

const operationsNavigation: NavItem[] = [
  { name: 'Pharmacy Dispensary', to: '/pharmacy', icon: Pill },
  { name: 'Laboratory Diagnostics', to: '/laboratory', icon: FlaskConical },
  { name: 'Billing & POS', to: '/billing', icon: Receipt },
];

const administrationNavigation: NavItem[] = [
  { name: 'Clinic Branches', to: '/admin/branches', icon: Building },
  { name: 'Staff & Roles', to: '/admin/staff', icon: UserCog },
];

export const AppSidebar: React.FC = () => {
  const renderNavSection = (title: string, items: NavItem[]) => (
    <div className="mb-6">
      <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
        {title}
      </span>
      <nav className="space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`
            }
          >
            <item.icon className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 shrink-0 overflow-y-auto">
      <div>
        {renderNavSection('Clinical Care', clinicalNavigation)}
        {renderNavSection('Operations', operationsNavigation)}
        {renderNavSection('Administration', administrationNavigation)}
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 text-center">
        <span>Elovira CMS v1.0.0</span>
      </div>
    </aside>
  );
};
