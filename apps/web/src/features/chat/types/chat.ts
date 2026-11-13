/**
 * Clinical Staff Messaging & Chat Domain Contracts
 *
 * Defines entities, conversation partners, online statuses, and message threads
 * for real-time internal hospital communication.
 *
 * @module features/chat/types
 */

/**
 * Chat participant / staff member profile in the conversation list.
 */
export interface ChatUser {
  /** Numeric identifier */
  id: number;
  /** Full name of colleague or patient */
  name: string;
  /** Relative asset URL for avatar image */
  avatar?: string;
  /** Initials fallback for avatar placeholders */
  initials?: string;
  /** Snippet preview of latest message in thread */
  lastMessage: string;
  /** Timestamp string of latest message */
  time: string;
  /** Count of unread messages pending review */
  unread: number;
  /** Boolean flag indicating thread has been read */
  read: boolean;
  /** Real-time online presence status */
  online: boolean;
}

/**
 * Individual chat communication in an active conversation thread.
 */
export interface ChatMessage {
  /** Message identifier */
  id: number;
  /** Textual message content */
  text: string;
  /** Dispatch timestamp */
  time: string;
  /** Boolean indicating whether message was sent by current user (`isMe = true`) */
  isMe: boolean;
}
