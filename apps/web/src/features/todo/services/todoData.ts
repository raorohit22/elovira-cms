/**
 * Clinical Checklists & Tasks Mock Seed Dataset
 *
 * Provides initial clinical task records grouped by priority tiers (High, Medium, Low),
 * staff assignee directory, and permitted taxonomy tags.
 *
 * @module features/todo/services/todoData
 */

import type { TodoAssignee, TodoItem } from "../types/todo";

export const AVAILABLE_ASSIGNEES: TodoAssignee[] = [
  { id: "1", name: "Sophie", avatar: "/src/assets/img/profiles/avatar-01.jpg" },
  { id: "2", name: "Cameron", avatar: "/src/assets/img/profiles/avatar-02.jpg" },
  { id: "3", name: "Doris", avatar: "/src/assets/img/profiles/avatar-03.jpg" },
  { id: "4", name: "Rufana", avatar: "/src/assets/img/profiles/avatar-05.jpg" },
  { id: "5", name: "Andrew", avatar: "/src/assets/img/profiles/avatar-06.jpg" },
  { id: "6", name: "Jessica", avatar: "/src/assets/img/profiles/avatar-09.jpg" },
];

export const AVAILABLE_TAGS = [
  "All Tags",
  "Internal",
  "Projects",
  "Meetings",
  "Reminder",
  "Research",
  "Social",
] as const;

export const INITIAL_TODOS: TodoItem[] = [
  // High Priority
  {
    id: "todo-1",
    title: "Finalize project proposal",
    description:
      "Review client requirements and finalize proposal document before final submission.",
    priority: "High",
    status: "Onhold",
    tags: ["Projects"],
    assignees: [
      AVAILABLE_ASSIGNEES[0],
      AVAILABLE_ASSIGNEES[1],
      AVAILABLE_ASSIGNEES[2],
    ],
    dueDate: "15 Jan 2025",
    createdDate: "10 Jan 2025",
    isStarred: true,
    isCompleted: false,
    progress: 45,
  },
  {
    id: "todo-2",
    title: "Submit to supervisor by EOD",
    description:
      "Prepare department weekly updates and submit report to clinic supervisor.",
    priority: "High",
    status: "Inprogress",
    tags: ["Internal"],
    assignees: [
      AVAILABLE_ASSIGNEES[0],
      AVAILABLE_ASSIGNEES[1],
      AVAILABLE_ASSIGNEES[2],
    ],
    dueDate: "25 May 2024",
    createdDate: "20 May 2024",
    isStarred: false,
    isCompleted: false,
    progress: 60,
  },
  {
    id: "todo-3",
    title: "Prepare presentation slides",
    description:
      "Draft presentation covering quarterly clinic revenue, patient admissions, and doctor rosters.",
    priority: "High",
    status: "Pending",
    tags: ["Reminder"],
    assignees: [
      AVAILABLE_ASSIGNEES[0],
      AVAILABLE_ASSIGNEES[1],
      AVAILABLE_ASSIGNEES[2],
    ],
    dueDate: "15 Jan 2025",
    createdDate: "12 Jan 2025",
    isStarred: false,
    isCompleted: true,
    progress: 100,
  },

  // Medium Priority
  {
    id: "todo-4",
    title: "Check and respond to emails",
    description:
      "Clear inbox of patient inquiries, prescription confirmations, and supplier emails.",
    priority: "Medium",
    status: "Completed",
    tags: ["Reminder"],
    assignees: [
      AVAILABLE_ASSIGNEES[0],
      AVAILABLE_ASSIGNEES[1],
      AVAILABLE_ASSIGNEES[2],
    ],
    dueDate: "Tomorrow",
    createdDate: "22 July 2025",
    isStarred: false,
    isCompleted: true,
    progress: 100,
  },
  {
    id: "todo-5",
    title: "Coordinate with department head on progress",
    description:
      "Bi-weekly sync on lab inventory levels, new medical equipment installation, and staff scheduling.",
    priority: "Medium",
    status: "Inprogress",
    tags: ["Internal"],
    assignees: [
      AVAILABLE_ASSIGNEES[4],
      AVAILABLE_ASSIGNEES[5],
      AVAILABLE_ASSIGNEES[1],
    ],
    dueDate: "25 May 2024",
    createdDate: "18 May 2024",
    isStarred: false,
    isCompleted: false,
    progress: 50,
  },

  // Low Priority
  {
    id: "todo-6",
    title: "Plan tasks for the next day",
    description:
      "Hiking is a long, vigorous walk, usually on trails or footpaths in the countryside. Walking for pleasure developed in Europe during the eighteenth century.",
    priority: "Low",
    status: "Pending",
    tags: ["Social"],
    assignees: [
      AVAILABLE_ASSIGNEES[0],
      AVAILABLE_ASSIGNEES[1],
      AVAILABLE_ASSIGNEES[2],
    ],
    dueDate: "Today",
    createdDate: "22 July 2025",
    isStarred: false,
    isCompleted: false,
    progress: 30,
  },
  {
    id: "todo-7",
    title: "Respond to any pending messages",
    description:
      "Review community medical forum questions and respond with verified health care guidance.",
    priority: "Low",
    status: "Completed",
    tags: ["Social"],
    assignees: [
      AVAILABLE_ASSIGNEES[0],
      AVAILABLE_ASSIGNEES[1],
      AVAILABLE_ASSIGNEES[3],
    ],
    dueDate: "14 Jan 2024",
    createdDate: "10 Jan 2024",
    isStarred: false,
    isCompleted: true,
    progress: 100,
  },
];
