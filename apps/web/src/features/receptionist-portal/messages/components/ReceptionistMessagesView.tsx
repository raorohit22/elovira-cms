/**
 * @file ReceptionistMessagesView.tsx
 * @description Receptionist Messaging & Front-Desk Communications view matching receptionist-messages.html.
 *
 * @module features/receptionist-portal/messages/components/ReceptionistMessagesView
 */

import React, { useState } from "react";
import { Search, Send, Paperclip, MoreVertical, Phone, Video } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";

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

const INITIAL_CONTACTS: MessageUser[] = [
  {
    id: "1",
    name: "Dr. Mick Thompson",
    role: "Cardiologist",
    avatar: doctor01,
    lastMessage: "Is patient James Adair ready for his ECG consultation?",
    time: "10:14 AM",
    unreadCount: 2,
  },
  {
    id: "2",
    name: "Dr. Sarah Lee",
    role: "Orthopedic",
    avatar: doctor02,
    lastMessage: "Please hold my 11:00 AM walk-in, running 15 min behind.",
    time: "09:45 AM",
  },
  {
    id: "3",
    name: "Dr. David Miller",
    role: "Neurologist",
    avatar: doctor03,
    lastMessage: "Did the patient bring their MRI scans?",
    time: "Yesterday",
  },
  {
    id: "4",
    name: "Nancy Thomas",
    role: "Triage Nurse",
    avatar: user01,
    lastMessage: "Vitals recorded for Token #A-104",
    time: "Yesterday",
    unreadCount: 1,
  },
  {
    id: "5",
    name: "Eugene Sikora",
    role: "Pharmacy Dispatch",
    avatar: user02,
    lastMessage: "Prescription receipt ready for collection",
    time: "02 Nov",
  },
];

const INITIAL_CONVERSATION: Record<string, ChatMessage[]> = {
  "1": [
    {
      id: "m1",
      sender: "them",
      text: "Good morning Laura! How is the morning clinic queue looking?",
      time: "10:02 AM",
    },
    {
      id: "m2",
      sender: "me",
      text: "Good morning Dr. Mick. We have 4 patients waiting in the queue for your room.",
      time: "10:05 AM",
    },
    {
      id: "m3",
      sender: "them",
      text: "Is patient James Adair ready for his ECG consultation?",
      time: "10:14 AM",
    },
  ],
  "2": [
    {
      id: "m4",
      sender: "them",
      text: "Please hold my 11:00 AM walk-in, running 15 min behind.",
      time: "09:45 AM",
    },
  ],
};

export const ReceptionistMessagesView: React.FC = () => {
  const [contacts] = useState<MessageUser[]>(INITIAL_CONTACTS);
  const [selectedUserId, setSelectedUserId] = useState<string>("1");
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>(
    INITIAL_CONVERSATION
  );
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const activeUser = contacts.find((c) => c.id === selectedUserId) || contacts[0];
  const activeMessages = conversations[selectedUserId] || [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "me",
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setConversations((prev) => ({
      ...prev,
      [selectedUserId]: [...(prev[selectedUserId] || []), newMsg],
    }));
    setInputText("");
  };

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-lg font-bold text-foreground">Front-Desk Messages</h1>
        <p className="text-xs text-muted-foreground">
          Real-time communications with doctors, nurses, and hospital staff
        </p>
      </div>

      <Card className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
          {/* Contacts Sidebar */}
          <div className="md:col-span-4 lg:col-span-4 border-r border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search staff..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-xs rounded-xs"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredContacts.map((contact) => {
                const isSelected = contact.id === selectedUserId;
                return (
                  <button
                    key={contact.id}
                    onClick={() => setSelectedUserId(contact.id)}
                    className={cn(
                      "w-full text-left p-3 flex items-start gap-3 transition-colors",
                      isSelected
                        ? "bg-primary/10 dark:bg-primary/20"
                        : "hover:bg-slate-50 dark:hover:bg-slate-900/60"
                    )}
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="h-10 w-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-semibold text-foreground truncate">
                          {contact.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {contact.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate mb-0.5">
                        {contact.role}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                        {contact.lastMessage}
                      </p>
                    </div>

                    {contact.unreadCount && (
                      <span className="flex-shrink-0 inline-flex items-center justify-center h-4 min-w-[16px] px-1 text-[10px] font-bold rounded-full bg-primary text-white">
                        {contact.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Window */}
          <div className="md:col-span-8 lg:col-span-8 flex flex-col">
            {/* Chat Header */}
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2.5">
                <img
                  src={activeUser.avatar}
                  alt={activeUser.name}
                  className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <h3 className="text-xs font-bold text-foreground">{activeUser.name}</h3>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Online • {activeUser.role}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-muted-foreground">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/30 dark:bg-slate-950/20">
              {activeMessages.map((msg) => {
                const isMe = msg.sender === "me";
                return (
                  <div
                    key={msg.id}
                    className={cn("flex flex-col", isMe ? "items-end" : "items-start")}
                  >
                    <div
                      className={cn(
                        "max-w-md px-3.5 py-2 rounded-lg text-xs",
                        isMe
                          ? "bg-primary text-white rounded-br-none shadow-xs"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-foreground rounded-bl-none shadow-xs"
                      )}
                    >
                      <p className="leading-relaxed">{msg.text}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-1 px-1">
                      {msg.time}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-muted-foreground hover:text-foreground"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <Input
                placeholder="Type a message to doctor / staff..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 h-9 text-xs rounded-xs"
              />
              <Button
                type="submit"
                size="sm"
                className="h-9 px-3 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
              >
                <Send className="h-3.5 w-3.5 mr-1" />
                Send
              </Button>
            </form>
          </div>
        </div>
      </Card>
    </div>
  );
};
