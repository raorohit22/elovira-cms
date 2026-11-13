/**
 * Global Constants & Domain Seed Collections
 *
 * Provides initial seed data structures for development and demonstration environments,
 * including directory contacts and calendar appointment schedules.
 *
 * @module config/constants
 */

/**
 * Domain entity representing a hospital directory contact.
 * Encompasses clinical staff, doctors, nurses, administrators, and patients.
 */
export type Contact = {
  /** Unique entity identifier */
  id: string;
  /** Full formatted display name */
  name: string;
  /** Relative asset URL for the contact's profile image */
  avatar: string;
  /** Primary contact email address */
  email: string;
  /** International formatted telephone number */
  phone: string;
  /** Departmental or clinical role designation (e.g., Admin, Doctor, Nurse, Patient) */
  role: string;
  /** Operational status controlling directory visibility and badge styling */
  status: "Active" | "Inactive";
};

/**
 * Baseline seed dataset of clinical contacts across hospital departments.
 */
export const INITIAL_CONTACTS: Contact[] = [
  {
    id: "1",
    name: "Carl Evans",
    avatar: "/src/assets/img/profiles/avatar-14.jpg",
    email: "carlevans@example.com",
    phone: "+1 216 354 7758",
    role: "Admin",
    status: "Active",
  },
  {
    id: "2",
    name: "Sarah Smith",
    avatar: "/src/assets/img/profiles/avatar-02.jpg",
    email: "sarahsmith@example.com",
    phone: "+1 555 123 4567",
    role: "Doctor",
    status: "Inactive",
  },
  {
    id: "3",
    name: "John Doe",
    avatar: "/src/assets/img/profiles/avatar-03.jpg",
    email: "johndoe@example.com",
    phone: "+1 987 654 3210",
    role: "Patient",
    status: "Active",
  },
  {
    id: "4",
    name: "Emily Davis",
    avatar: "/src/assets/img/profiles/avatar-04.jpg",
    email: "emilydavis@example.com",
    phone: "+1 444 333 2222",
    role: "Nurse",
    status: "Active",
  },
  {
    id: "5",
    name: "Michael Brown",
    avatar: "/src/assets/img/profiles/avatar-05.jpg",
    email: "michaelbrown@example.com",
    phone: "+1 777 888 9999",
    role: "Admin",
    status: "Inactive",
  },
  {
    id: "6",
    name: "Michael Brown",
    avatar: "/src/assets/img/profiles/avatar-05.jpg",
    email: "michaelbrown@example.com",
    phone: "+1 777 888 9999",
    role: "Admin",
    status: "Inactive",
  },
  {
    id: "7",
    name: "Michael Brown",
    avatar: "/src/assets/img/profiles/avatar-05.jpg",
    email: "michaelbrown@example.com",
    phone: "+1 777 888 9999",
    role: "Admin",
    status: "Inactive",
  },
  {
    id: "10",
    name: "Michael Brown",
    avatar: "/src/assets/img/profiles/avatar-05.jpg",
    email: "michaelbrown@example.com",
    phone: "+1 777 888 9999",
    role: "Admin",
    status: "Inactive",
  },
  {
    id: "8",
    name: "Michael Brown",
    avatar: "/src/assets/img/profiles/avatar-05.jpg",
    email: "michaelbrown@example.com",
    phone: "+1 777 888 9999",
    role: "Admin",
    status: "Inactive",
  },
  {
    id: "9",
    name: "Michael Brown",
    avatar: "/src/assets/img/profiles/avatar-05.jpg",
    email: "michaelbrown@example.com",
    phone: "+1 777 888 9999",
    role: "Admin",
    status: "Inactive",
  },
];

/**
 * Calculates an ISO-8601 formatted date string (`YYYY-MM-DD`) for a specified calendar day
 * relative to the current active month and year.
 *
 * Ensures mock calendar entries always populate the current viewing period dynamically.
 *
 * @param day - Target calendar day of the month (1-31).
 * @returns ISO formatted date string (`YYYY-MM-DD`).
 */
export const currentMonthDate = (day: number): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const date = new Date(year, month, day);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
};

/**
 * Seed clinical calendar appointment items populated dynamically relative to current month.
 */
export const INITIAL_EVENTS = [
  {
    id: "1",
    title: "Today's Task",
    start: currentMonthDate(new Date().getDate()),
    backgroundColor: "transparent",
    className: "border-0 shadow-none hover:bg-transparent",
    extendedProps: {
      avatars: ["/src/assets/img/profiles/avatar-10.jpg"],
    },
  },
  {
    id: "2",
    title: "Team A",
    start: currentMonthDate(4),
    backgroundColor: "transparent",
    className: "border-0 shadow-none hover:bg-transparent",
    extendedProps: {
      avatars: [
        "/src/assets/img/profiles/avatar-02.jpg",
        "/src/assets/img/profiles/avatar-03.jpg",
        "/src/assets/img/profiles/avatar-04.jpg",
      ],
    },
  },
  {
    id: "3",
    title: "Team B",
    start: currentMonthDate(6),
    backgroundColor: "transparent",
    className: "border-0 shadow-none hover:bg-transparent",
    extendedProps: {
      avatars: [
        "/src/assets/img/profiles/avatar-05.jpg",
        "/src/assets/img/profiles/avatar-06.jpg",
        "/src/assets/img/profiles/avatar-07.jpg",
      ],
    },
  },
  {
    id: "4",
    title: "Team C",
    start: currentMonthDate(15),
    backgroundColor: "transparent",
    className: "border-0 shadow-none hover:bg-transparent",
    extendedProps: {
      avatars: [
        "/src/assets/img/profiles/avatar-08.jpg",
        "/src/assets/img/profiles/avatar-09.jpg",
        "/src/assets/img/profiles/avatar-10.jpg",
      ],
    },
  },
  {
    id: "5",
    title: "Meeting",
    start: currentMonthDate(18),
    backgroundColor: "transparent",
    className: "border-0 shadow-none hover:bg-transparent",
    extendedProps: {
      avatars: [
        "/src/assets/img/profiles/avatar-11.jpg",
        "/src/assets/img/profiles/avatar-12.jpg",
      ],
    },
  },
];
