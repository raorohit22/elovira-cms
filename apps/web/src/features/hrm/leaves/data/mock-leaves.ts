/**
 * @file mock-leaves.ts
 * @description Standardized initial mock data for HRM Leaves and Leave Types matching leaves.html & leave-type.html.
 *
 * @module features/hrm/leaves/data/mock-leaves
 */

import type {
  LeaveRequest,
  LeaveTypeItem,
  LeaveMetricItem,
  LeaveCategory,
} from "../types/leave";

import user08 from "@/assets/img/users/user-08.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user25 from "@/assets/img/users/user-25.jpg";
import user29 from "@/assets/img/users/user-29.jpg";
import user12 from "@/assets/img/users/user-12.jpg";

import bg01 from "@/assets/img/bg/attendance-bg-01.png";
import bg02 from "@/assets/img/bg/attendance-bg-02.png";
import bg03 from "@/assets/img/bg/attendance-bg-03.png";
import bg04 from "@/assets/img/bg/attendance-bg-04.png";

export const LEAVE_METRICS: LeaveMetricItem[] = [
  {
    title: "Total Present",
    value: 180,
    changePercent: "+10.6%",
    isPositive: true,
    iconBgClass: "bg-blue-50 dark:bg-blue-950/40",
    iconBorderClass: "border-blue-200 dark:border-blue-800",
    iconTextClass: "text-blue-600 dark:text-blue-400",
    bgImage: bg01,
    iconName: "user-check",
  },
  {
    title: "Planned Leaves",
    value: 10,
    changePercent: "+8.95%",
    isPositive: true,
    iconBgClass: "bg-emerald-50 dark:bg-emerald-950/40",
    iconBorderClass: "border-emerald-200 dark:border-emerald-800",
    iconTextClass: "text-emerald-600 dark:text-emerald-400",
    bgImage: bg02,
    iconName: "user-x",
  },
  {
    title: "Unplanned Leaves",
    value: 50,
    changePercent: "+3.78%",
    isPositive: true,
    iconBgClass: "bg-amber-50 dark:bg-amber-950/40",
    iconBorderClass: "border-amber-200 dark:border-amber-800",
    iconTextClass: "text-amber-600 dark:text-amber-400",
    bgImage: bg03,
    iconName: "user-minus",
  },
  {
    title: "Pending Requests",
    value: 15,
    changePercent: "+7.65%",
    isPositive: true,
    iconBgClass: "bg-rose-50 dark:bg-rose-950/40",
    iconBorderClass: "border-rose-200 dark:border-rose-800",
    iconTextClass: "text-rose-600 dark:text-rose-400",
    bgImage: bg04,
    iconName: "clock",
  },
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: "EMP020",
    employeeId: "emp-20",
    employeeName: "James Adair",
    employeeAvatar: user08,
    leaveType: "Sick Leave",
    fromDate: "30 Apr 2025",
    toDate: "30 Apr 2025",
    daysCount: 1,
    appliedOn: "22 Apr 2025",
    status: "Approved",
    duration: "Full Day",
    reason: "Suffering from seasonal viral flu and fever.",
  },
  {
    id: "EMP019",
    employeeId: "emp-19",
    employeeName: "Adam Milne",
    employeeAvatar: user03,
    leaveType: "Casual Leave",
    fromDate: "15 Apr 2025",
    toDate: "15 Apr 2025",
    daysCount: 2,
    appliedOn: "12 Apr 2025",
    status: "Rejected",
    duration: "Full Day",
    reason: "Family personal engagement outside the city.",
  },
  {
    id: "EMP018",
    employeeId: "emp-18",
    employeeName: "Richard Clark",
    employeeAvatar: user04,
    leaveType: "Emergency",
    fromDate: "02 Apr 2025",
    toDate: "03 Apr 2025",
    daysCount: 3,
    appliedOn: "01 Apr 2025",
    status: "Approved",
    duration: "Full Day",
    reason: "Medical emergency involving immediate family member.",
  },
  {
    id: "EMP017",
    employeeId: "emp-17",
    employeeName: "Robert Reid",
    employeeAvatar: user05,
    leaveType: "Vacation",
    fromDate: "12 Mar 2025",
    toDate: "13 Mar 2025",
    daysCount: 1,
    appliedOn: "05 Mar 2025",
    status: "Rejected",
    duration: "Full Day",
    reason: "Planned personal annual vacation.",
  },
  {
    id: "EMP016",
    employeeId: "emp-16",
    employeeName: "Dottie Jeny",
    employeeAvatar: user06,
    leaveType: "Maternity",
    fromDate: "27 Mar 2025",
    toDate: "29 Mar 2025",
    daysCount: 2,
    appliedOn: "20 Mar 2025",
    status: "Approved",
    duration: "Full Day",
    reason: "Maternity health consultation and pre-delivery rest.",
  },
  {
    id: "EMP015",
    employeeId: "emp-15",
    employeeName: "Cheryl Bilodeau",
    employeeAvatar: user07,
    leaveType: "Paternity",
    fromDate: "05 Mar 2025",
    toDate: "05 Mar 2025",
    daysCount: 1,
    appliedOn: "01 Mar 2025",
    status: "Rejected",
    duration: "Full Day",
    reason: "Paternity support for newborn childcare.",
  },
  {
    id: "EMP014",
    employeeId: "emp-14",
    employeeName: "Valerie Padgett",
    employeeAvatar: user02,
    leaveType: "Sick Leave",
    fromDate: "24 Feb 2025",
    toDate: "25 Feb 2025",
    daysCount: 2,
    appliedOn: "15 Feb 2025",
    status: "Rejected",
    duration: "Full Day",
    reason: "Acute dental surgical procedure recovery.",
  },
  {
    id: "EMP013",
    employeeId: "emp-13",
    employeeName: "Diane Nash",
    employeeAvatar: user25,
    leaveType: "Casual Leave",
    fromDate: "16 Feb 2025",
    toDate: "17 Feb 2025",
    daysCount: 1,
    appliedOn: "09 Feb 2025",
    status: "Approved",
    duration: "Full Day",
    reason: "Attending university graduation ceremony.",
  },
  {
    id: "EMP012",
    employeeId: "emp-12",
    employeeName: "Sally Cavazos",
    employeeAvatar: user29,
    leaveType: "Emergency",
    fromDate: "01 Feb 2025",
    toDate: "01 Feb 2025",
    daysCount: 2,
    appliedOn: "01 Feb 2025",
    status: "Approved",
    duration: "Full Day",
    reason: "Home structural repair following water emergency.",
  },
  {
    id: "EMP011",
    employeeId: "emp-11",
    employeeName: "Forest Heath",
    employeeAvatar: user12,
    leaveType: "Vacation",
    fromDate: "25 Jan 2025",
    toDate: "29 Jan 2025",
    daysCount: 5,
    appliedOn: "12 Jan 2025",
    status: "Rejected",
    duration: "Full Day",
    reason: "Mid-winter vacation trip with family.",
  },
];

export const INITIAL_LEAVE_TYPES: LeaveTypeItem[] = [
  {
    id: "lt-01",
    name: "Sick Leave",
    quota: 12,
    createdOn: "30 Apr 2025",
    status: "Active",
    description: "Paid leave allotted for illness, medical diagnosis, or treatment.",
  },
  {
    id: "lt-02",
    name: "Casual Leave",
    quota: 12,
    createdOn: "15 Apr 2025",
    status: "Inactive",
    description: "Paid leave for unforeseen individual personal matters.",
  },
  {
    id: "lt-03",
    name: "Emergency",
    quota: 5,
    createdOn: "02 Apr 2025",
    status: "Active",
    description: "Urgent short-notice leave for critical personal emergencies.",
  },
  {
    id: "lt-04",
    name: "Vacation",
    quota: 15,
    createdOn: "12 Mar 2025",
    status: "Active",
    description: "Standard earned annual recreation and holiday leave.",
  },
  {
    id: "lt-05",
    name: "Maternity",
    quota: 90,
    createdOn: "27 Mar 2025",
    status: "Active",
    description: "Statutory paid parental leave for expecting mothers.",
  },
  {
    id: "lt-06",
    name: "Paternity",
    quota: 15,
    createdOn: "05 Mar 2025",
    status: "Active",
    description: "Statutory paid parental leave for new fathers.",
  },
];

export const LEAVE_CATEGORIES: LeaveCategory[] = [
  "Sick Leave",
  "Casual Leave",
  "Emergency",
  "Vacation",
  "Maternity",
  "Paternity",
];

export const MOCK_EMPLOYEES = [
  { id: "emp-20", name: "James Adair", avatar: user08 },
  { id: "emp-19", name: "Adam Milne", avatar: user03 },
  { id: "emp-18", name: "Richard Clark", avatar: user04 },
  { id: "emp-17", name: "Robert Reid", avatar: user05 },
  { id: "emp-16", name: "Dottie Jeny", avatar: user06 },
  { id: "emp-15", name: "Cheryl Bilodeau", avatar: user07 },
  { id: "emp-14", name: "Valerie Padgett", avatar: user02 },
  { id: "emp-13", name: "Diane Nash", avatar: user25 },
  { id: "emp-12", name: "Sally Cavazos", avatar: user29 },
  { id: "emp-11", name: "Forest Heath", avatar: user12 },
];
