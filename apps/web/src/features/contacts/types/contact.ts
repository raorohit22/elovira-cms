/**
 * Hospital Staff & Contacts Domain Contracts
 *
 * Defines directory records, role designations, and form input structures
 * for clinical practitioners, nursing personnel, administrative staff, and patients.
 *
 * @module features/contacts/types
 */

/**
 * Domain entity representing an individual staff member or hospital contact.
 */
export interface Contact {
  /** Unique entity identifier */
  id: string;
  /** Full display name */
  name: string;
  /** Contact email address */
  email: string;
  /** Telephone number */
  phone: string;
  /** Clinical or organizational role (e.g. Admin, Doctor, Nurse, Patient) */
  role: string;
  /** Profile avatar image path */
  avatar: string;
  /** Operational activity status controlling directory listing */
  status: "Active" | "Inactive";
}

/**
 * Authoring form payload for adding new staff contacts.
 */
export interface ContactFormData {
  /** First name */
  firstName: string;
  /** Family / last name */
  lastName: string;
  /** Email address */
  email: string;
  /** Phone number */
  phone: string;
  /** Assigned organizational role */
  role: string;
}
