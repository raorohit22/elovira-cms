/**
 * @file NurseMessagesView.tsx
 * @description Nurse communication & staff messaging view matching nurses-messages.html.
 *
 * @module features/nurse-portal/messages/components/NurseMessagesView
 */

import React, { useState } from "react";
import { Search, Send, Paperclip } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import avatar01 from "@/assets/img/profiles/avatar-01.jpg";
import avatar04 from "@/assets/img/profiles/avatar-04.jpg";
import avatar03 from "@/assets/img/profiles/avatar-03.jpg";
import avatar05 from "@/assets/img/profiles/avatar-05.jpg";

interface MessageUser {
  id: string;
  name: string;
  role: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unreadCount?: number;
}

interface ChatMessage {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
}

const mockContacts: MessageUser[] = [
  {
    id: "1",
    name: "Dr. Mark Smith",
    role: "Attending Cardiologist",
    avatar: avatar01,
    lastMessage: "Hey Nancy! Did you check Bed 12A's BP?",
    time: "10:10 AM",
  },
  {
    id: "2",
    name: "Eugene Sikora",
    role: "Staff Nurse (ICU)",
    avatar: avatar04,
    lastMessage: "How are your patients today?",
    time: "08:26 AM",
    unreadCount: 5,
  },
  {
    id: "3",
    name: "Robert Fassett",
    role: "Charge Nurse",
    avatar: avatar03,
    lastMessage: "Shift schedule update for tomorrow",
    time: "Yesterday",
    unreadCount: 2,
  },
  {
    id: "4",
    name: "Andrew Fletcher",
    role: "Pharmacist",
    avatar: avatar05,
    lastMessage: "Medication restocked in Ward A dispenser",
    time: "Yesterday",
  },
];

export const NurseMessagesView: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<MessageUser>(mockContacts[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "them",
      text: "Hey Nancy! Did you check Bed 12A's arterial BP reading after the dose?",
      time: "10:10 AM",
    },
    {
      id: "2",
      sender: "me",
      text: "Hi Dr. Smith! Yes, just completed. It's trending down from 150/95 to 138/88 mmHg. SpO2 is holding at 94%.",
      time: "10:12 AM",
    },
    {
      id: "3",
      sender: "them",
      text: "Excellent. Keep hourly vitals logging on the telemetry board. I'll drop by during rounds at 11 AM.",
      time: "10:15 AM",
    },
  ]);
  const [inputVal, setInputVal] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    const newMsg: ChatMessage = {
      id: String(Date.now()),
      sender: "me",
      text: inputVal,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputVal("");
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden h-[calc(100vh-180px)] flex flex-col md:flex-row">
      {/* Contact List */}
      <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-3 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search chats..."
              className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {mockContacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => setSelectedUser(contact)}
              className={cn(
                "p-3 flex items-center justify-between cursor-pointer transition-colors",
                selectedUser.id === contact.id
                  ? "bg-primary/10 dark:bg-primary/20"
                  : "hover:bg-slate-50 dark:hover:bg-slate-900"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="h-9 w-9 rounded-full object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-foreground truncate">
                    {contact.name}
                  </h4>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {contact.lastMessage}
                  </p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <span className="text-[10px] text-muted-foreground block mb-1">
                  {contact.time}
                </span>
                {contact.unreadCount && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                    {contact.unreadCount}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/20">
        {/* Header */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={selectedUser.avatar}
              alt={selectedUser.name}
              className="h-8 w-8 rounded-full object-cover"
            />
            <div>
              <h3 className="text-xs font-bold text-foreground">
                {selectedUser.name}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {selectedUser.role} &middot;{" "}
                <span className="text-emerald-600 font-medium">Online</span>
              </p>
            </div>
          </div>
        </div>

        {/* Message Bubble History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex",
                msg.sender === "me" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-md rounded-xs p-3 text-xs leading-relaxed shadow-xs",
                  msg.sender === "me"
                    ? "bg-primary text-white"
                    : "bg-white dark:bg-slate-900 text-foreground border border-slate-200 dark:border-slate-800"
                )}
              >
                <p className="m-0">{msg.text}</p>
                <span
                  className={cn(
                    "text-[10px] block mt-1 text-right",
                    msg.sender === "me"
                      ? "text-white/80"
                      : "text-muted-foreground"
                  )}
                >
                  {msg.time}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Input area */}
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
            className="h-8 px-3 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    </Card>
  );
};
