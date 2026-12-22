/**
 * Clinical Staff Chat Route Orchestrator wired cleanly to `/clinic/workspace/chat-contacts` & `/messages`.
 * @module routes/applications/chat/index
 */

import { useMemo, useState } from "react";
import { toast } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatMessageArea } from "@/features/chat/components/ChatMessageArea";
import type { ChatMessage, ChatUser } from "@/features/chat/types/chat";
import {
  useChatContacts,
  useSendWorkspaceMessage,
  useWorkspaceMessages,
} from "@/lib/hooks/use-workspace";
import { useAuthStore } from "@/store/auth";
import { formatUserRolesLabel, resolveRoleTokensToNames } from "@/lib/role-display";

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "CS"
  );
}

function ChatApplication() {
  const currentUser = useAuthStore((s) => s.user);
  const { data: contacts = [] } = useChatContacts();
  const { data: allMessages = [] } = useWorkspaceMessages();
  const sendMessage = useSendWorkspaceMessage();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const users = useMemo<ChatUser[]>(() => {
    const others = contacts.filter((c) => c.id !== currentUser?.id);
    const list = others.length > 0 ? others : contacts;
    return list.map((c) => {
      const threadMsgs = allMessages.filter(
        (m) => m.senderId === c.id || m.recipientId === c.id || m.threadId === c.id,
      );
      const last = threadMsgs[threadMsgs.length - 1];
      const unreadCount = threadMsgs.filter(
        (m) => !m.isRead && m.senderId === c.id,
      ).length;
      const displayContactRole = resolveRoleTokensToNames([c.role])[0] || "Staff";
      return {
        id: c.id,
        name: c.name,
        role: displayContactRole,
        avatar: c.avatar || undefined,
        initials: getInitials(c.name),
        lastMessage: last?.content || displayContactRole,
        time: last?.time || "",
        unread: unreadCount,
        read: unreadCount === 0,
        online: c.status === "online",
      };
    });
  }, [contacts, allMessages, currentUser?.id]);

  const activeChat = users.find((u) => u.id === selectedUserId) ?? users[0] ?? null;

  const filteredUsers = useMemo(
    () =>
      users.filter((user) =>
        user.name.toLowerCase().includes(searchKeyword.toLowerCase()),
      ),
    [users, searchKeyword],
  );

  const threadMessages = useMemo<ChatMessage[]>(() => {
    if (!activeChat) return [];
    return allMessages
      .filter(
        (m) =>
          m.senderId === activeChat.id ||
          m.recipientId === activeChat.id ||
          m.threadId === activeChat.id,
      )
      .map((m) => ({
        id: m.id,
        text: m.content,
        time: m.time,
        isMe: m.senderId === currentUser?.id || m.senderName === currentUser?.fullName,
      }));
  }, [allMessages, activeChat, currentUser?.id, currentUser?.fullName]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    try {
      await sendMessage.mutateAsync({
        threadId: activeChat.id,
        portalScope: "workspace-chat",
        senderId: currentUser?.id,
        senderName: currentUser?.fullName || "Clinic Staff",
        senderRole: formatUserRolesLabel(currentUser, "Staff"),
        recipientId: activeChat.id,
        recipientName: activeChat.name,
        recipientRole: activeChat.role || "Staff",
        content: newMessage.trim(),
      });
      setNewMessage("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="w-full">
      <PageHeader
        title="Chat"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications" },
          { title: "Chat" },
        ]}
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm mb-0 flex flex-col h-[calc(100vh-140px)] shadow-xs overflow-hidden">
        <div className="p-0 flex-1 flex flex-col lg:flex-row h-full">
          <ChatSidebar
            users={filteredUsers}
            activeChat={activeChat}
            onSelectUser={(u) => setSelectedUserId(u.id)}
            searchKeyword={searchKeyword}
            onSearchChange={setSearchKeyword}
          />
          <ChatMessageArea
            activeChat={activeChat}
            messages={threadMessages}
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
