/**
 * @file ProfileDropdown.tsx
 * @description Authenticated user profile menu rendered in the global application header.
 *
 * Reads live identity from `/iam/me` and `useAuthStore`, adapts profile route by active portal,
 * and triggers session revocation on logout.
 */

import { useLocation, useNavigate, Link } from "react-router";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { UserCircle, Settings, ArrowRightLeft, LogOut } from "lucide-react";
import {
  isDoctorRoute,
  isNurseRoute,
  isPatientRoute,
  isPharmacistRoute,
  isReceptionistRoute,
} from "@/config/navigation";
import { useMyProfile } from "@/lib/hooks/use-iam-profile";
import { useAuthStore } from "@/store/auth";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";
}

function getProfilePath(pathname: string): string {
  if (isDoctorRoute(pathname)) return "/doctors-profile-settings";
  if (isPatientRoute(pathname)) return "/patient-profile-settings";
  if (isPharmacistRoute(pathname)) return "/pharmacist-profile-settings";
  if (isNurseRoute(pathname)) return "/nurse-profile-settings";
  if (isReceptionistRoute(pathname)) return "/receptionist-profile-settings";
  return "/profile-settings";
}

export function ProfileDropdown() {
  const location = useLocation();
  const navigate = useNavigate();
  const authUser = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { data: me } = useMyProfile();

  const user = me || authUser;
  const displayName = user?.fullName || user?.email || "Clinic User";
  const displayRole = (me?.profile?.specialty as string) || user?.roles?.[0] || "Staff";
  const avatarUrl = (me?.profile?.avatar as string) || "";
  const initials = getInitials(displayName);
  const profilePath = getProfilePath(location.pathname);

  const handleLogout = async () => {
    await logout();
    navigate("/login-basic");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div data-title="Profile" className="ml-2 flex items-center cursor-pointer relative">
          <Avatar className="h-8 w-8 border border-[var(--topbar-border)]">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-success ring-2 ring-[var(--topbar-bg)]" />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-60 p-2 bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-foreground)]"
      >
        <div className="flex items-center gap-2 rounded-md bg-[var(--color-muted)] p-2 mb-2">
          <Avatar className="h-10 w-10">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium leading-none mb-1 text-[var(--color-foreground)] truncate">
              {displayName}
            </p>
            <p className="text-xs text-[var(--color-muted-foreground)] truncate">{displayRole}</p>
          </div>
        </div>

        <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]">
          <Link to={profilePath} className="flex items-center gap-2 w-full">
            <UserCircle className="h-4 w-4" />
            <span>Profile Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]">
          <Link to="/profile-settings" className="flex items-center gap-2 w-full">
            <Settings className="h-4 w-4" />
            <span>Account Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer py-2 focus:bg-[var(--color-muted)] focus:text-[var(--color-foreground)]">
          <Link to="/finance-accounts/transactions" className="flex items-center gap-2 w-full">
            <ArrowRightLeft className="h-4 w-4" />
            <span>Transactions</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          onSelect={handleLogout}
          className="cursor-pointer py-2 text-danger focus:text-danger focus:bg-danger/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
