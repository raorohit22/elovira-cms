/**
 * Hospital Staff Chat Mock Dataset Service
 *
 * Provides initial conversation threads, message histories, online statuses,
 * and sample thread dialogues between clinical departments.
 *
 * @module features/chat/services/chatData
 */

import avatar01 from "@/assets/img/profiles/avatar-01.jpg";
import avatar03 from "@/assets/img/profiles/avatar-03.jpg";
import avatar04 from "@/assets/img/profiles/avatar-04.jpg";
import avatar05 from "@/assets/img/profiles/avatar-05.jpg";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar07 from "@/assets/img/profiles/avatar-07.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar10 from "@/assets/img/profiles/avatar-10.jpg";
import type { ChatUser, ChatMessage } from "../types/chat";

export const MOCK_USERS: ChatUser[] = [
  {
    id: 1,
    name: "Mark Smith",
    avatar: avatar01,
    lastMessage: "Hey Sam! Did you Ch...",
    time: "10:10 AM",
    unread: 0,
    read: true,
    online: true,
  },
  {
    id: 2,
    name: "Eugene Sikora",
    avatar: avatar04,
    lastMessage: "How are your Today",
    time: "08:26 AM",
    unread: 5,
    read: false,
    online: false,
  },
  {
    id: 3,
    name: "Robert Fassett",
    avatar: avatar03,
    lastMessage: "Here are some of ve...",
    time: "yesterday",
    unread: 5,
    read: false,
    online: false,
  },
  {
    id: 4,
    name: "Andrew Fletcher",
    avatar: avatar05,
    lastMessage: "Use tools like Trello...",
    time: "yesterday",
    unread: 0,
    read: true,
    online: true,
  },
  {
    id: 5,
    name: "Tyron Derby",
    initials: "TD",
    lastMessage: "Let's reconvene next...",
    time: "12:55 PM",
    unread: 0,
    read: true,
    online: false,
  },
  {
    id: 6,
    name: "Anna Johnson",
    avatar: avatar06,
    lastMessage: "How are your Today",
    time: "12:54 PM",
    unread: 0,
    read: false,
    online: true,
  },
  {
    id: 7,
    name: "Emily Davis",
    avatar: avatar07,
    lastMessage: "Sure, I can help with...",
    time: "11:47 PM",
    unread: 0,
    read: false,
    online: true,
  },
  {
    id: 8,
    name: "Susan Denton",
    avatar: avatar08,
    lastMessage: "I'll share the meeting...",
    time: "10:43 PM",
    unread: 0,
    read: false,
    online: true,
  },
  {
    id: 9,
    name: "David Cruz",
    avatar: avatar10,
    lastMessage: "Let me know if you...",
    time: "10:43 PM",
    unread: 0,
    read: false,
    online: true,
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    text: "Hey mark! Did you check out the new logo design?",
    time: "02:39 PM",
    isMe: false,
  },
  {
    id: 2,
    text: "Not yet. Can you send it here?",
    time: "02:39 PM",
    isMe: true,
  },
  {
    id: 3,
    text: "Sure! Please check the below logo Attached!!!",
    time: "02:39 PM",
    isMe: false,
  },
  {
    id: 4,
    text: "Looks clean! I like the font. Maybe try a slightly darker blue?",
    time: "10:00 AM",
    isMe: true,
  },
  {
    id: 5,
    text: "Perfect! That layout will work great on the landing page. 👍",
    time: "10:05 AM",
    isMe: false,
  },
  { id: 6, text: "Perfect It looks Great!!!", time: "10:00 AM", isMe: true },
];
