/**
 * Active Chat Message Stream & Composer Component
 *
 * Primary conversation view:
 * - Active recipient header with voice/video call triggers, status indicator, and context menu.
 * - Timestamped message speech bubbles (distinguishing incoming vs. outgoing with `isMe`).
 * - Rich multimedia attachment actions (camera, image, audio, location).
 * - Text composer with emoji toggle and dispatch button.
 *
 * @module features/chat/components/ChatMessageArea
 */

import React from "react";
import {
  Phone,
  Video,
  Info,
  X,
  Trash2,
  MoreHorizontal,
  MoreVertical,
  Smile,
  Paperclip,
  Send,
  CornerUpLeft,
  CornerUpRight,
  Copy,
  Heart,
  CheckSquare,
  Archive,
  Pin,
  Camera,
  ImageIcon,
  Music,
  MapPin,
  UserCheck,
  VolumeX,
  MicOff,
  CheckCheck,
} from "lucide-react";
import {
  Button,
  Input,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";

import { useAuthStore } from "@/store/auth";
import type { ChatUser, ChatMessage } from "../types/chat";

export interface ChatMessageAreaProps {
  activeChat: ChatUser | null;
  messages: ChatMessage[];
  newMessage: string;
  onNewMessageChange: (val: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  onCloseMobileChat?: () => void;
}

export const ChatMessageArea: React.FC<ChatMessageAreaProps> = ({
  activeChat,
  messages,
  newMessage,
  onNewMessageChange,
  onSendMessage,
  onCloseMobileChat,
}) => {
  const currentUser = useAuthStore((s) => s.user);
  const myInitials = (currentUser?.fullName || "Me")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "ME";

  if (!activeChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-slate-900 text-xs text-slate-500">
        Select a clinical team member to view or send messages.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-slate-900">
      {/* Active Chat Header */}
      <div className="flex items-center justify-between flex-wrap gap-y-3 p-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center">
          <span className="relative mr-2 flex-shrink-0 inline-block">
            {activeChat.avatar ? (
              <img
                src={activeChat.avatar}
                alt={activeChat.name}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <span className="w-10 h-10 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center text-sm">
                {activeChat.initials}
              </span>
            )}
            {activeChat.online && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
            )}
          </span>
          <div>
            <h6 className="text-sm font-semibold mb-0.5 text-slate-900 dark:text-white">
              {activeChat.name}
            </h6>
            <p className="mb-0 flex items-center text-[13px] text-slate-500">
              <span
                className={`w-2 h-2 rounded-full mr-1.5 ${
                  activeChat.online
                    ? "bg-green-500"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              ></span>
              {activeChat.online ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        {/* Action Buttons with data-title tooltips */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors"
            data-title="Voice Call"
          >
            <Phone className="w-4 h-4" />
          </Button>
          <Button
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors"
            data-title="Video Call"
          >
            <Video className="w-4 h-4" />
          </Button>
          <Button
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
            data-title="Delete Chat"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          {onCloseMobileChat && (
            <Button
              className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors lg:hidden"
              data-title="Close Chat"
              onClick={onCloseMobileChat}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
          <Button
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors"
            data-title="Info"
          >
            <Info className="w-4 h-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors outline-none"
                data-title="More Options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-2 shadow-xs rounded-sm"
            >
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer rounded-md py-1.5 focus:text-primary">
                <Heart className="w-4 h-4 mr-2" /> Favourite
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer rounded-md py-1.5 focus:text-primary">
                <VolumeX className="w-4 h-4 mr-2" /> Mute
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer rounded-md py-1.5 focus:text-primary">
                <MicOff className="w-4 h-4 mr-2" /> Block
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer rounded-md py-1.5 focus:text-primary">
                <Trash2 className="w-4 h-4 mr-2" /> Clear chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar group">
        <div className="text-center mb-4 mt-2">
          <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full px-3 py-1 text-xs font-medium border border-slate-200 dark:border-slate-700">
            Today
          </span>
        </div>

        {messages.map((msg) =>
          !msg.isMe ? (
            <div className="mb-4 max-w-[75%]" key={msg.id}>
              <div className="flex items-start">
                <span className="relative mr-2 flex-shrink-0 inline-block">
                  {activeChat.avatar ? (
                    <img
                      src={activeChat.avatar}
                      className="w-8 h-8 rounded-full object-cover"
                      alt={activeChat.name}
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center">
                      {activeChat.initials || activeChat.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  {activeChat.online && (
                    <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
                  )}
                </span>
                <div>
                  <div className="flex items-center mb-1">
                    <h6 className="text-sm font-semibold mb-0 text-slate-900 dark:text-white">
                      {activeChat.name}
                    </h6>
                    <p className="mb-0 flex items-center text-xs text-slate-500 ml-2">
                      <span className="w-1 h-1 rounded-full bg-slate-400 mr-2"></span>
                      {msg.time}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tr-sm rounded-br-sm rounded-bl-sm border border-slate-200 dark:border-slate-700 shadow-xs text-sm">
                      <p className="mb-0">{msg.text}</p>
                    </div>
                    <div className="ml-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button className="p-1.5 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-full transition-colors outline-none shadow-none border-0">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-48 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-2 shadow-xs rounded-sm"
                        >
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <CornerUpLeft className="w-4 h-4 mr-2" /> Reply
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <CornerUpRight className="w-4 h-4 mr-2" /> Forward
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Copy className="w-4 h-4 mr-2" /> Copy
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Heart className="w-4 h-4 mr-2" /> Mark as Favourite
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-red-500 cursor-pointer rounded-md py-1.5">
                            <Trash2 className="w-4 h-4 mr-2 text-red-500" /> Delete
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <CheckSquare className="w-4 h-4 mr-2" /> Mark as Unread
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Archive className="w-4 h-4 mr-2" /> Archive Chat
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Pin className="w-4 h-4 mr-2" /> Pin Chat
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-4 max-w-[75%] ml-auto" key={msg.id}>
              <div className="flex items-start justify-end">
                <div>
                  <div className="flex items-center justify-end mb-1">
                    <p className="mb-0 flex items-center text-xs text-slate-500 mr-2">
                      <CheckCheck className="text-green-500 w-[14px] h-[14px] mr-1" />
                      {msg.time}
                      <span className="w-1 h-1 rounded-full bg-slate-400 ml-2"></span>
                    </p>
                    <h6 className="text-sm font-semibold mb-0 text-slate-900 dark:text-white">
                      You
                    </h6>
                  </div>
                  <div className="flex items-center justify-end">
                    <div className="mr-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button className="p-1.5 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-full transition-colors outline-none shadow-none border-0">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-48 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-2 shadow-xs rounded-sm"
                        >
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <CornerUpLeft className="w-4 h-4 mr-2" /> Reply
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <CornerUpRight className="w-4 h-4 mr-2" /> Forward
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Copy className="w-4 h-4 mr-2" /> Copy
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Heart className="w-4 h-4 mr-2" /> Mark as Favourite
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-red-500 cursor-pointer rounded-md py-1.5">
                            <Trash2 className="w-4 h-4 mr-2 text-red-500" /> Delete
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <CheckSquare className="w-4 h-4 mr-2" /> Mark as Unread
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Archive className="w-4 h-4 mr-2" /> Archive Chat
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                            <Pin className="w-4 h-4 mr-2" /> Pin Chat
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="p-3 bg-primary text-white rounded-tl-sm rounded-br-sm rounded-bl-sm shadow-xs text-sm">
                      <p className="mb-0">{msg.text}</p>
                    </div>
                  </div>
                </div>
                <span className="relative ml-2 flex-shrink-0 inline-block">
                  <span className="w-8 h-8 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
                    {myInitials}
                  </span>
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
                </span>
              </div>
            </div>
          )
        )}
      </div>

      {/* Message Composer Footer */}
      <div className="flex items-center border-t border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-900">
        <div className="flex-1">
          <Input
            type="text"
            className="w-full border-0 bg-transparent py-2 px-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-0"
            placeholder="Type Something..."
            value={newMessage}
            onChange={(e) => onNewMessageChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSendMessage(e);
            }}
          />
        </div>
        <div className="flex items-center gap-1.5 ml-2">
          <Button
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            data-title="Attach Document"
          >
            <Paperclip className="w-4 h-4" />
          </Button>
          <Button
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            data-title="Insert Emoji"
          >
            <Smile className="w-4 h-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors outline-none"
                data-title="More Media"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side="top"
              sideOffset={8}
              className="w-40 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-2 shadow-xs rounded-sm mb-1"
            >
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                <Camera className="w-4 h-4 mr-2" /> Camera
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                <ImageIcon className="w-4 h-4 mr-2" /> Gallery
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                <Music className="w-4 h-4 mr-2" /> Audio
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                <MapPin className="w-4 h-4 mr-2" /> Location
              </DropdownMenuItem>
              <DropdownMenuItem className="text-[13px] text-slate-600 dark:text-slate-300 hover:text-primary cursor-pointer rounded-md py-1.5">
                <UserCheck className="w-4 h-4 mr-2" /> Contact
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full ml-1 transition-colors ${
              newMessage.trim()
                ? "bg-primary text-white hover:bg-primary/90"
                : "bg-primary/50 text-white cursor-not-allowed"
            }`}
            onClick={onSendMessage}
            disabled={!newMessage.trim()}
            data-title="Send Message"
          >
            <Send className="w-[18px] h-[18px] ml-0.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
