/**
 * Clinical Notes Seed Dataset Service
 *
 * Provides pre-populated clinical memos, personal reminders, and operational notes
 * complete with assigned authors, timestamps, domain tags, priority indicators,
 * and initial starred states.
 *
 * @module features/notes/services/notesData
 */

import avatar01 from "@/assets/img/profiles/avatar-01.jpg";
import avatar02 from "@/assets/img/profiles/avatar-02.jpg";
import avatar03 from "@/assets/img/profiles/avatar-03.jpg";
import avatar05 from "@/assets/img/profiles/avatar-05.jpg";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar07 from "@/assets/img/profiles/avatar-07.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar09 from "@/assets/img/profiles/avatar-09.jpg";
import avatar10 from "@/assets/img/profiles/avatar-10.jpg";
import type { Note } from "../types/note";

export const INITIAL_NOTES: Note[] = [
  {
    id: "note-1",
    title: "Plan a trip to another country",
    date: "20 Jan 2024",
    description:
      "Space, the final frontier. These are the voyages of the Starship Enterprise.",
    priority: "Medium",
    tag: "Personal",
    assigneeName: "Kathleen",
    assigneeAvatar: avatar01,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-2",
    title: "Improve touch typing",
    date: "22 Jan 2024",
    description:
      "Well, the way they make shows is, they make one show, and that show is on television.",
    priority: "Low",
    tag: "Work",
    assigneeName: "James Hong",
    assigneeAvatar: avatar02,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-3",
    title: "Learn calligraphy",
    date: "24 Jan 2024",
    description:
      "Calligraphy, the art of beautiful handwriting. It derives from Greek words meaning beautiful.",
    priority: "Low",
    tag: "Social",
    assigneeName: "Cameron Drake",
    assigneeAvatar: avatar03,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-4",
    title: "Backup Files EOD",
    date: "20 Jan 2024",
    description:
      "Project files should be backed up before the end of the day onto remote secure drives.",
    priority: "High",
    tag: "Personal",
    assigneeName: "Sean Hill",
    assigneeAvatar: avatar05,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-5",
    title: "Download Server Logs",
    date: "25 Jan 2024",
    description:
      "Server log is a text document that contains a record of all activity and error occurrences.",
    priority: "Low",
    tag: "Work",
    assigneeName: "Emily Davis",
    assigneeAvatar: avatar06,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-6",
    title: "Team meet at Starbucks",
    date: "25 Jan 2024",
    description:
      "Starbucks is an American multinational chain of coffeehouses and roastery reserves.",
    priority: "Medium",
    tag: "Social",
    assigneeName: "Theresa",
    assigneeAvatar: avatar07,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-7",
    title: "Create a new project",
    date: "27 Jan 2024",
    description:
      "New hospital clinical flow tracking module specification and user journey mockups.",
    priority: "High",
    tag: "Work",
    assigneeName: "Arman Janes",
    assigneeAvatar: avatar08,
    starred: false,
    status: "Active",
    category: "all",
  },
  {
    id: "note-8",
    title: "Take a hike at a local park",
    date: "28 Jan 2024",
    description:
      "Hiking involves a long energetic walk in a natural environment to de-stress and reset.",
    priority: "Medium",
    tag: "Personal",
    assigneeName: "David Cruz",
    assigneeAvatar: avatar09,
    starred: true,
    status: "Active",
    category: "all",
  },
  {
    id: "note-9",
    title: "Research a topic interested",
    date: "28 Jan 2024",
    description:
      "Research a topic interested by listening actively and attentively to specialist podcasts.",
    priority: "Medium",
    tag: "Work",
    assigneeName: "Sarah Smith",
    assigneeAvatar: avatar10,
    starred: true,
    status: "Active",
    category: "all",
  },
];
