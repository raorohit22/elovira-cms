/**
 * Clinical Staff Messaging & Chat Domain Contracts
 *
 * Defines entities, conversation partners, online statuses, and message threads
 * for real-time internal clinic communication.
 *
 * @module features/chat/types
 */

/**
 * Chat participant / staff member profile in the conversation list.
 */
export interface ChatUser {
  id: string;
  name: string;
  role?: string;
  avatar?: string;
  initials?: string;
  lastMessage: string;
  time: string;
  unread: number;
  read: boolean;
  online: boolean;
}

export interface ChatMessage {
  id: string;
  text: string;
  time: string;
  isMe: boolean;
}
