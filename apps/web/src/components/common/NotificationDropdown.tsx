/**
 * Clinical Notification Dropdown Drawer Component
 *
 * Sticky header notification drawer:
 * - Animated pulsing unread badge dot indicator.
 * - Scrollable stream of clinical events, doctor schedule modifications, and patient admissions.
 * - Timestamp relative indicators and dismiss controls.
 * - Link to full notification management page.
 *
 * @module components/common/NotificationDropdown
 */

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Bell, Clock, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

// Mock Data
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor06 from "@/assets/img/doctors/doctor-06.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";

export function NotificationDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          data-title="Notifications"
          className="relative border border-[var(--topbar-border)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-fg)]/10 hover:text-[var(--topbar-fg)] transition-colors"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-0 top-0 block h-2 w-2 rounded-full bg-danger ring-2 ring-[var(--topbar-bg)] animate-pulse"></span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[300px] sm:w-[350px] p-0 bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-foreground)] overflow-hidden group"
      >
        {/* Header */}
        <div className="p-4 border-b border-[var(--color-border)]">
          <h6 className="m-0 text-base font-semibold text-[var(--color-foreground)]">
            Notifications
          </h6>
        </div>

        {/* Body */}
        <div className="max-h-[300px] overflow-y-auto [&::-webkit-scrollbar]:w-3.5 [&::-webkit-scrollbar-thumb]:border-4 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-clip-padding [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-transparent group-hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/20 hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40 [&::-webkit-scrollbar-track]:bg-transparent">
          {/* Item 1 */}
          <DropdownMenuItem className="p-4 border-b border-[var(--color-border)] rounded-none flex items-start gap-3 cursor-pointer focus:bg-[var(--color-muted)] hover:bg-[var(--color-muted)]">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={doctor01} alt="Dr. Smith" />
              <AvatarFallback>DS</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-[var(--color-foreground)] leading-tight">
                Dr. Smith
              </p>
              <p className="text-[13px] text-[var(--color-muted-foreground)] leading-snug">
                updated the{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  surgery
                </span>{" "}
                schedule.
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs flex items-center text-[var(--color-muted-foreground)]">
                  <Clock className="h-3 w-3 mr-1" />4 min ago
                </span>
                <div className="flex items-center gap-2">
                  <button
                    className="h-2 w-2 rounded-full bg-danger"
                    title="Mark as Read"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  ></button>
                  <button
                    className="text-[var(--color-muted-foreground)] hover:text-danger transition-colors"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </DropdownMenuItem>

          {/* Item 2 */}
          <DropdownMenuItem className="p-4 border-b border-[var(--color-border)] rounded-none flex items-start gap-3 cursor-pointer focus:bg-[var(--color-muted)] hover:bg-[var(--color-muted)]">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={doctor06} alt="Dr. Patel" />
              <AvatarFallback>DP</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-[var(--color-foreground)] leading-tight">
                Dr. Patel
              </p>
              <p className="text-[13px] text-[var(--color-muted-foreground)] leading-snug">
                completed a{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  follow-up
                </span>{" "}
                report for patient{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  Emily
                </span>
                .
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs flex items-center text-[var(--color-muted-foreground)]">
                  <Clock className="h-3 w-3 mr-1" />8 min ago
                </span>
                <div className="flex items-center gap-2">
                  <button
                    className="h-2 w-2 rounded-full bg-danger"
                    title="Mark as Read"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  ></button>
                  <button
                    className="text-[var(--color-muted-foreground)] hover:text-danger transition-colors"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </DropdownMenuItem>

          {/* Item 3 */}
          <DropdownMenuItem className="p-4 border-b border-[var(--color-border)] rounded-none flex items-start gap-3 cursor-pointer focus:bg-[var(--color-muted)] hover:bg-[var(--color-muted)]">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={doctor02} alt="Emily" />
              <AvatarFallback>EM</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-[var(--color-foreground)] leading-tight">
                Emily
              </p>
              <p className="text-[13px] text-[var(--color-muted-foreground)] leading-snug">
                booked an appointment with{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  Dr. Patel
                </span>{" "}
                for{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  April 15
                </span>
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs flex items-center text-[var(--color-muted-foreground)]">
                  <Clock className="h-3 w-3 mr-1" />
                  15 min ago
                </span>
                <div className="flex items-center gap-2">
                  <button
                    className="h-2 w-2 rounded-full bg-danger"
                    title="Mark as Read"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  ></button>
                  <button
                    className="text-[var(--color-muted-foreground)] hover:text-danger transition-colors"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </DropdownMenuItem>

          {/* Item 4 */}
          <DropdownMenuItem className="p-4 border-b border-[var(--color-border)] border-b-0 rounded-none flex items-start gap-3 cursor-pointer focus:bg-[var(--color-muted)] hover:bg-[var(--color-muted)]">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={doctor04} alt="Emily" />
              <AvatarFallback>EM</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-[var(--color-foreground)] leading-tight">
                Emily
              </p>
              <p className="text-[13px] text-[var(--color-muted-foreground)] leading-snug">
                booked an appointment with{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  Dr. Patel
                </span>{" "}
                for{" "}
                <span className="font-medium text-[var(--color-foreground)]">
                  April 15
                </span>
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs flex items-center text-[var(--color-muted-foreground)]">
                  <Clock className="h-3 w-3 mr-1" />
                  15 min ago
                </span>
                <div className="flex items-center gap-2">
                  <button
                    className="h-2 w-2 rounded-full bg-danger"
                    title="Mark as Read"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  ></button>
                  <button
                    className="text-[var(--color-muted-foreground)] hover:text-danger transition-colors"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </DropdownMenuItem>
        </div>

        {/* Footer */}
        <div className="p-2 text-center border-t border-[var(--color-border)] bg-[var(--color-card)] rounded-b-md">
          <Link
            to="/"
            className="text-sm text-primary underline hover:text-primary/80 transition-colors"
          >
            View All Notifications
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
