import { useLocation, Link } from "@tanstack/react-router";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import {
  UserCircle,
  Settings,
  Bell,
  ArrowRightLeft,
  LogOut,
} from "lucide-react";
import avatar01 from "@/assets/img/profiles/avatar-01.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user08 from "@/assets/img/users/user-08.jpg";
import { isDoctorRoute, isPatientRoute, isPharmacistRoute } from "@/config/navigation";

/**
 * @file ProfileDropdown.tsx
 * @description Enterprise user profile avatar menu rendered in the global application header.
 * 
 * Provides access to administrator profile settings, account configurations, notification
 * preferences toggles, transaction logs, and authentication logout triggers.
 *
 * Architecture Notes:
 * - Employs Radix UI DropdownMenu primitives for full WCAG-compliant keyboard navigation and focus management.
 * - Integrates inline Switch component for immediate client-side notification preference toggling.
 * - Adheres to CSS variable tokens for topbar boundaries, borders, and muted surfaces across themes.
 */

/**
 * ProfileDropdown Component
 *
 * Renders user avatar trigger with online status badge and multi-tier management menu.
 *
 * @returns {JSX.Element} Interactive profile menu dropdown container
 */
export function ProfileDropdown() {
  const location = useLocation();
  const isDoctor = isDoctorRoute(location.pathname);
  const isPatient = isPatientRoute(location.pathname);
  const isPharmacist = isPharmacistRoute(location.pathname);

  const currentUser = isDoctor
    ? {
        name: "Dr. Michael Smith",
        role: "Cardiologist",
        avatar: doctor01,
        initials: "MS",
        profilePath: "/doctors-profile-settings",
      }
    : isPatient
      ? {
          name: "Carol Lam",
          role: "Patient",
          avatar: user02,
          initials: "CL",
          profilePath: "/patient-profile-settings",
        }
      : isPharmacist
        ? {
            name: "Sarah Mills",
            role: "Pharmacist",
            avatar: user08,
            initials: "SM",
            profilePath: "/pharmacist-profile-settings",
          }
        : {
            name: "Jimmy Anderson",
            role: "Administrator",
            avatar: avatar01,
            initials: "JA",
            profilePath: "/profile-settings",
          };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div data-title="Profile" className="ml-2 flex items-center cursor-pointer relative">
          <Avatar className="h-8 w-8 border border-[var(--topbar-border)]">
            <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {currentUser.initials}
            </AvatarFallback>
          </Avatar>
          <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-success ring-2 ring-[var(--topbar-bg)]"></span>
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60 p-2 bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-foreground)]">
        <div className="flex items-center gap-2 rounded-md bg-[var(--color-muted)] p-2 mb-2">
          <Avatar className="h-10 w-10">
            <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
            <AvatarFallback>{currentUser.initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium leading-none mb-1 text-[var(--color-foreground)]">
              {currentUser.name}
            </p>
            <p className="text-xs text-[var(--color-muted-foreground)]">{currentUser.role}</p>
          </div>
        </div>

        <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]">
          <Link to={currentUser.profilePath as any} className="flex items-center gap-2 w-full">
            <UserCircle className="h-4 w-4" />
            <span>Profile Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]">
          <Link to={"/profile-settings" as any} className="flex items-center gap-2 w-full">
            <Settings className="h-4 w-4" />
            <span>Account Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem
          className="cursor-pointer py-2 flex items-center justify-between focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]"
          onSelect={(e) => e.preventDefault()}
        >
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span>Notifications</span>
          </div>
          <Switch id="notify" size="sm" />
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer py-2 focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]">
          <ArrowRightLeft className="h-4 w-4" />
          <span>Transactions</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem className="cursor-pointer py-2 text-danger focus:text-danger focus:bg-danger/10">
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
