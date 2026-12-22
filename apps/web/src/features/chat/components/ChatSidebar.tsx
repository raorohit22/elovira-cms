/**
 * Clinical Staff Chat Sidebar Component
 *
 * Left drawer panel for chat interface:
 * - Current user status bar with avatar and departmental role.
 * - Quick-start "New Chat" action button.
 * - Live contact search input.
 * - Conversation roster with presence indicators (online/offline),
 *   read/delivery checkmarks, and unread badge counters.
 *
 * @module features/chat/components/ChatSidebar
 */

import React from "react";
import { Search, Plus, Check, CheckCheck } from "lucide-react";
import { Button, Input } from "@elovira/ui";
import { useAuthStore } from "@/store/auth";
import { formatUserRolesLabel } from "@/lib/role-display";
import type { ChatUser } from "../types/chat";

export interface ChatSidebarProps {
  users: ChatUser[];
  activeChat: ChatUser | null;
  onSelectUser: (user: ChatUser) => void;
  searchKeyword: string;
  onSearchChange: (keyword: string) => void;
  onNewChat?: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  users,
  activeChat,
  onSelectUser,
  searchKeyword,
  onSearchChange,
  onNewChat,
}) => {
  const currentUser = useAuthStore((s) => s.user);
  const displayName = currentUser?.fullName || "Clinic Staff";
  const displayRole = formatUserRolesLabel(currentUser, "Staff");
  const initials = displayName.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "CS";

  return (
    <div className="flex-shrink-0 w-full lg:w-[350px] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center">
          <span className="w-10 h-10 rounded-full mr-2 flex-shrink-0 bg-primary/10 text-primary font-semibold flex items-center justify-center text-sm">
            {initials}
          </span>
          <div>
            <h6 className="text-sm font-semibold mb-0.5 text-slate-900 dark:text-white">
              {displayName}
            </h6>
            <p className="text-[13px] text-slate-500 mb-0">{displayRole}</p>
          </div>
        </div>
        <Button
          className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-white hover:bg-primary/90 transition-colors"
          data-title="New Chat"
          onClick={onNewChat}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Search Bar */}
      <div>
        <div className="flex items-center w-full p-4 pb-0">
          <div className="flex items-center w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md overflow-hidden focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all">
            <span className="pl-3 pr-2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <Input
              type="text"
              className="flex-1 bg-transparent border-0 py-2.5 px-2 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-400 w-full focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Search Keyword"
              value={searchKeyword}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        {/* User Conversation List */}
        <div className="p-4 flex-1 overflow-y-auto h-[calc(100vh-270px)] custom-scrollbar group">
          <h6 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            All Messages
          </h6>

          {users.map((user) => (
            <div
              key={user.id}
              className={`flex items-center justify-between rounded-md p-3 mb-1 cursor-pointer transition-colors ${
                activeChat?.id === user.id
                  ? "bg-slate-100 dark:bg-slate-800"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
              onClick={() => onSelectUser(user)}
            >
              <div className="flex items-center overflow-hidden">
                {user.avatar ? (
                  <div className="relative mr-2 flex-shrink-0 inline-block">
                    <img
                      src={user.avatar}
                      className="w-10 h-10 rounded-full object-cover"
                      alt={user.name}
                    />
                    {user.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                    )}
                  </div>
                ) : (
                  <div className="relative mr-2 flex-shrink-0 inline-block">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center text-sm">
                      {user.initials}
                    </div>
                    {user.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                    )}
                  </div>
                )}

                <div className="overflow-hidden pr-2">
                  <h6 className="text-sm font-semibold mb-0.5 text-slate-900 dark:text-white hover:text-primary">
                    {user.name}
                  </h6>
                  <p className="text-[13px] text-slate-500 mb-0 truncate w-32">
                    {user.lastMessage}
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0 flex flex-col items-end">
                <span className="text-xs text-slate-700 dark:text-slate-300 block mb-1">
                  {user.time}
                </span>
                {user.unread > 0 ? (
                  <span className="bg-red-500 text-white rounded-full w-[18px] h-[18px] flex items-center justify-center text-[10px] ml-auto">
                    {user.unread}
                  </span>
                ) : (
                  <span
                    className={`block ${
                      user.read ? "text-green-500" : "text-slate-400"
                    }`}
                  >
                    {user.read ? (
                      <CheckCheck className="w-[14px] h-[14px]" />
                    ) : (
                      <Check className="w-[14px] h-[14px]" />
                    )}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
