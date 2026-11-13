/**
 * Clinical Staff Chat Route Orchestrator
 *
 * Route endpoint (`/applications/chat/`):
 * - Manages active recipient selection and thread message state.
 * - Controls live contact filtering and message dispatch lifecycle.
 * - Bridges `ChatSidebar` conversation drawer and `ChatMessageArea` active viewport.
 *
 * @module routes/applications/chat/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatMessageArea } from "@/features/chat/components/ChatMessageArea";
import { MOCK_USERS, INITIAL_MESSAGES } from "@/features/chat/services/chatData";
import type { ChatUser, ChatMessage } from "@/features/chat/types/chat";

export const Route = createFileRoute("/applications/chat/")({
  component: ChatApplication,
});

/**
 * ChatApplication Page
 *
 * Enterprise orchestrator for the real-time chat application.
 * Manages active conversation selection, message dispatch, and user search filtering.
 * Delegates sidebar user navigation and message stream rendering to reusable feature components.
 */
function ChatApplication() {
  const [activeChat, setActiveChat] = useState<ChatUser>(MOCK_USERS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [newMessage, setNewMessage] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const filteredUsers = MOCK_USERS.filter((user) =>
    user.name.toLowerCase().includes(searchKeyword.toLowerCase()),
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: newMessage,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isMe: true,
      },
    ]);
    setNewMessage("");
  };

  return (
    <div className="w-full">
      {/* Page Header */}
      <PageHeader
        title="Chat"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications" },
          { title: "Chat" },
        ]}
      />

      {/* Main Chat Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm mb-0 flex flex-col h-[calc(100vh-140px)] shadow-xs overflow-hidden">
        <div className="p-0 flex-1 flex flex-col lg:flex-row h-full">
          <ChatSidebar
            users={filteredUsers}
            activeChat={activeChat}
            onSelectUser={setActiveChat}
            searchKeyword={searchKeyword}
            onSearchChange={setSearchKeyword}
          />
          <ChatMessageArea
            activeChat={activeChat}
            messages={messages}
            newMessage={newMessage}
            onNewMessageChange={setNewMessage}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
}

export default ChatApplication;
