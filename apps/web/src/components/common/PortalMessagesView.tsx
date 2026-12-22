/**
 * @file PortalMessagesView.tsx
 * @description Reusable real-time staff/portal messaging view wired to `/clinic/workspace/chat-contacts` & `/clinic/workspace/messages`.
 *
 * @module components/common/PortalMessagesView
 */

import React, { useMemo, useState } from "react";
import { Paperclip, Search, Send } from "lucide-react";
import { Button, Card, Input, toast } from "@elovira/ui";
import { cn } from "@/lib/utils";
import { formatUserRolesLabel, resolveRoleTokensToNames } from "@/lib/role-display";
import { formatStatusText } from "@/lib/display-labels";
import { useAuthStore } from "@/store/auth";
import {
  useChatContacts,
  useSendWorkspaceMessage,
  useWorkspaceMessages,
  type WorkspaceContactUser,
} from "@/lib/hooks/use-workspace";

export interface PortalMessagesViewProps {
  portalScope: string;
  searchPlaceholder?: string;
}

export const PortalMessagesView: React.FC<PortalMessagesViewProps> = ({
  portalScope,
  searchPlaceholder = "Search chats...",
}) => {
  const user = useAuthStore((s) => s.user);
  const { data: contacts = [] } = useChatContacts();
  const [selectedId, setSelectedId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [inputVal, setInputVal] = useState("");

  const visibleContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts
      .map((c) => ({
        ...c,
        role: resolveRoleTokensToNames([c.role])[0] || "Staff",
      }))
      .filter(
        (c) =>
          c.id !== user?.id &&
          (!q || c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q)),
      );
  }, [contacts, search, user?.id]);

  const selectedContact: WorkspaceContactUser | undefined =
    visibleContacts.find((c) => c.id === selectedId) ?? visibleContacts[0];

  const { data: messages = [] } = useWorkspaceMessages(portalScope, selectedContact?.id);
  const sendMutation = useSendWorkspaceMessage();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = inputVal.trim();
    if (!content || !selectedContact) return;
    try {
      await sendMutation.mutateAsync({
        portalScope,
        threadId: selectedContact.id,
        senderId: user?.id || "usr_staff",
        senderName: user?.fullName || "Clinic Staff",
        senderRole: formatUserRolesLabel(user, "Staff"),
        recipientId: selectedContact.id,
        recipientName: selectedContact.name,
        recipientRole: selectedContact.role,
        content,
      });
      setInputVal("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  const renderAvatar = (contact: { name: string; avatar?: string }, sizeClass = "h-9 w-9") =>
    contact.avatar ? (
      <img
        src={contact.avatar}
        alt={contact.name}
        className={cn(sizeClass, "rounded-full object-cover flex-shrink-0")}
      />
    ) : (
      <div
        className={cn(
          sizeClass,
          "rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center flex-shrink-0",
        )}
      >
        {contact.name
          .split(/\s+/)
          .map((p) => p[0] || "")
          .join("")
          .slice(0, 2)
          .toUpperCase() || "EL"}
      </div>
    );

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden h-[calc(100vh-180px)] flex flex-col md:flex-row">
      {/* Contact List */}
      <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-3 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {visibleContacts.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground text-center">No staff contacts found.</p>
          ) : (
            visibleContacts.map((contact) => (
              <div
                key={contact.id}
                onClick={() => setSelectedId(contact.id)}
                className={cn(
                  "p-3 flex items-center justify-between cursor-pointer transition-colors",
                  selectedContact?.id === contact.id
                    ? "bg-primary/10 dark:bg-primary/20"
                    : "hover:bg-slate-50 dark:hover:bg-slate-900",
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {renderAvatar(contact)}
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-foreground truncate">{contact.name}</h4>
                    <p className="text-[11px] text-muted-foreground truncate">{contact.role}</p>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-medium capitalize">
                  {contact.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/20">
        {selectedContact ? (
          <>
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {renderAvatar(selectedContact, "h-8 w-8")}
                <div>
                  <h3 className="text-xs font-bold text-foreground">{selectedContact.name}</h3>
                  <p className="text-[11px] text-muted-foreground">
                    {selectedContact.role} &middot;{" "}
                    <span className="text-emerald-600 font-medium">{formatStatusText(selectedContact.status)}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-center text-xs text-muted-foreground py-8">
                  No messages yet. Start the clinical conversation below.
                </p>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === user?.id;
                  return (
                    <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                      <div
                        className={cn(
                          "max-w-md rounded-xs p-3 text-xs leading-relaxed shadow-xs",
                          isMe
                            ? "bg-primary text-white"
                            : "bg-white dark:bg-slate-900 text-foreground border border-slate-200 dark:border-slate-800",
                        )}
                      >
                        <p className="m-0">{msg.content}</p>
                        <span
                          className={cn(
                            "text-[10px] block mt-1 text-right",
                            isMe ? "text-white/80" : "text-muted-foreground",
                          )}
                        >
                          {msg.time}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <Input
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Type your message..."
                className="h-8 text-xs rounded-xs flex-1 border-slate-200 dark:border-slate-800"
              />
              <Button
                type="submit"
                size="sm"
                disabled={sendMutation.isPending}
                className="h-8 px-3 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
            Select a contact to view messages.
          </div>
        )}
      </div>
    </Card>
  );
};
