/**
 * @file PharmacistMessagesView.tsx
 * @description Pharmacist messaging view with conversation list, active thread, and composer matching pharmacist-messages.html.
 *
 * @module features/pharmacist-portal/messages/components/PharmacistMessagesView
 */

import React, { useState } from "react";
import {
  CheckCheck,
  MoreVertical,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface Conversation {
  id: string;
  name: string;
  role: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unreadCount?: number;
  online: boolean;
}

interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  time: string;
  isMe: boolean;
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    name: "Dr. Michael Smith",
    role: "Cardiologist",
    avatar: "/assets/img/profiles/avatar-01.jpg",
    lastMessage: "Can we substitute Amoxicillin for Alberto Ripley?",
    time: "10:10 AM",
    online: true,
  },
  {
    id: "conv-2",
    name: "MedSupply Co. (Eugene)",
    role: "Supplier Representative",
    avatar: "/assets/img/profiles/avatar-04.jpg",
    lastMessage: "The insulin batch PO-3401 has been dispatched.",
    time: "08:26 AM",
    unreadCount: 3,
    online: true,
  },
  {
    id: "conv-3",
    name: "Dr. Sarah Patel",
    role: "General Physician",
    avatar: "/assets/img/profiles/avatar-03.jpg",
    lastMessage: "Please verify dosage on prescription #PR-2041.",
    time: "Yesterday",
    online: false,
  },
  {
    id: "conv-4",
    name: "Andrew Fletcher",
    role: "Inventory Lead",
    avatar: "/assets/img/profiles/avatar-05.jpg",
    lastMessage: "Ward Store transfer request #TR-2201 verified.",
    time: "Yesterday",
    online: false,
  },
  {
    id: "conv-5",
    name: "Carol Lam",
    role: "Patient",
    avatar: "/assets/img/profiles/avatar-08.jpg",
    lastMessage: "Is my refill ready for pickup this afternoon?",
    time: "May 24",
    online: true,
  },
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  "conv-1": [
    {
      id: "m1",
      senderName: "Dr. Michael Smith",
      senderAvatar: "/assets/img/profiles/avatar-01.jpg",
      content: "Hello Sarah, did you get the revised prescription for Alberto Ripley?",
      time: "09:45 AM",
      isMe: false,
    },
    {
      id: "m2",
      senderName: "Sarah Mills",
      senderAvatar: "/assets/img/users/user-08.jpg",
      content: "Yes Dr. Smith, 250mg capsule format is available. We have 40 units in stock.",
      time: "09:48 AM",
      isMe: true,
    },
    {
      id: "m3",
      senderName: "Dr. Michael Smith",
      senderAvatar: "/assets/img/profiles/avatar-01.jpg",
      content: "Can we substitute Amoxicillin for Alberto Ripley? 5-day cycle standard.",
      time: "10:10 AM",
      isMe: false,
    },
  ],
};

export const PharmacistMessagesView: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string>("conv-1");
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [search, setSearch] = useState("");
  const [inputText, setInputText] = useState("");

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];
  const activeMessages = messages[activeConvId] || [];

  const filteredConversations = conversations.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderName: "Sarah Mills",
      senderAvatar: "/assets/img/users/user-08.jpg",
      content: inputText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isMe: true,
    };

    setMessages((prev) => ({
      ...prev,
      [activeConvId]: [...(prev[activeConvId] || []), newMessage],
    }));

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConvId ? { ...c, lastMessage: inputText, time: "Just now" } : c
      )
    );

    setInputText("");
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col md:flex-row h-[calc(100vh-210px)] min-h-[550px]">
      {/* Sidebar Contacts List */}
      <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
        {/* User Card */}
        <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/img/users/user-08.jpg"
              alt="Sarah Mills"
              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              onError={(e) => {
                e.currentTarget.src = "/assets/img/profiles/avatar-02.jpg";
              }}
            />
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Sarah Mills
              </h3>
              <p className="text-[11px] text-slate-500">Chief Pharmacist</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => toast.info("Start new clinical consultation thread.")}
            className="h-7 w-7 p-0 rounded-xs bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filteredConversations.map((c) => {
            const isActive = c.id === activeConvId;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setActiveConvId(c.id);
                  if (c.unreadCount) {
                    setConversations((prev) =>
                      prev.map((item) =>
                        item.id === c.id ? { ...item, unreadCount: 0 } : item
                      )
                    );
                  }
                }}
                className={`w-full text-left p-3 flex items-start gap-3 transition-colors ${
                  isActive
                    ? "bg-primary/10 border-l-2 border-primary"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={c.avatar}
                    alt={c.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    onError={(e) => {
                      e.currentTarget.src = "/assets/img/profiles/avatar-02.jpg";
                    }}
                  />
                  {c.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {c.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 shrink-0">{c.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mb-1">{c.role}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {c.lastMessage}
                  </p>
                </div>

                {c.unreadCount ? (
                  <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
                    {c.unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Active Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <img
                src={activeConv.avatar}
                alt={activeConv.name}
                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                onError={(e) => {
                  e.currentTarget.src = "/assets/img/profiles/avatar-02.jpg";
                }}
              />
              {activeConv.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
              )}
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {activeConv.name}
              </h3>
              <p className="text-[11px] text-slate-500">
                {activeConv.role} &bull;{" "}
                <span className={activeConv.online ? "text-emerald-600 font-medium" : ""}>
                  {activeConv.online ? "Online" : "Offline"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toast.info(`Starting voice call with ${activeConv.name}...`)}
              className="h-8 w-8 p-0 rounded-xs text-slate-600 hover:text-slate-900 dark:text-slate-300"
            >
              <Phone className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toast.info(`Starting clinical video conference with ${activeConv.name}...`)}
              className="h-8 w-8 p-0 rounded-xs text-slate-600 hover:text-slate-900 dark:text-slate-300"
            >
              <Video className="w-4 h-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-xs text-slate-600 hover:text-slate-900 dark:text-slate-300"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 rounded-xs text-xs">
                <DropdownMenuItem onClick={() => toast.info("Thread archived.")}>
                  Archive Conversation
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.info("Marked as unread.")}>
                  Mark as Unread
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => toast.error("Thread deleted.")}
                  className="text-rose-600"
                >
                  Delete Conversation
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Message Thread Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="text-center my-2">
            <span className="text-[10px] font-semibold uppercase px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
              Today
            </span>
          </div>

          {activeMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${msg.isMe ? "justify-end" : "justify-start"}`}
            >
              {!msg.isMe && (
                <img
                  src={msg.senderAvatar}
                  alt={msg.senderName}
                  className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
                  onError={(e) => {
                    e.currentTarget.src = "/assets/img/profiles/avatar-02.jpg";
                  }}
                />
              )}

              <div
                className={`max-w-[70%] rounded-sm p-3 text-xs ${
                  msg.isMe
                    ? "bg-primary text-white rounded-br-none shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none"
                }`}
              >
                <p className="leading-relaxed">{msg.content}</p>
                <div
                  className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                    msg.isMe ? "text-primary-foreground/75" : "text-slate-400"
                  }`}
                >
                  <span>{msg.time}</span>
                  {msg.isMe && <CheckCheck className="w-3.5 h-3.5" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input Footer */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 shrink-0 bg-white dark:bg-slate-900"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => toast.info("Attach lab report, PO, or prescription file.")}
            className="h-8 w-8 p-0 rounded-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <Paperclip className="w-4 h-4" />
          </Button>

          <Input
            type="text"
            placeholder="Type your message here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="h-9 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
          />

          <Button
            type="submit"
            size="sm"
            className="h-9 px-3 rounded-sm bg-primary text-white hover:bg-primary/90 text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5 mr-1" />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
};
