/**
 * @file mock-pages.ts
 * @description Mock datasets and language options for Content Pages matching pages.html.
 *
 * Implements:
 * - 5 initial page records from pages.html (Home, Specializations, Doctors, Blog, Contact Us)
 * - Supported language and location options for page management
 *
 * @module features/content/pages/data/mock-pages
 */

import type { PageItem } from "../types/page";

export const INITIAL_PAGE_ITEMS: PageItem[] = [
  {
    id: "page-1",
    title: "Home",
    slug: "home",
    metaDescription: "Preclinic Hospital Management System Home Page",
    metaKeywords: "hospital, healthcare, clinic, preclinic",
    location: "Top Menu",
    language: "English",
    content: "Welcome to Preclinic, your leading digital healthcare management platform.",
    status: "Active",
    createdAt: "2025-01-10",
  },
  {
    id: "page-2",
    title: "Specializations",
    slug: "specializations",
    metaDescription: "Expert doctors by specialization to meet your needs",
    metaKeywords: "departments, doctors",
    location: "Top Menu",
    language: "English",
    content:
      "Browse and connect with expert doctors across a wide range of medical specializations to meet your healthcare needs.",
    status: "Active",
    createdAt: "2025-01-12",
  },
  {
    id: "page-3",
    title: "Doctors",
    slug: "doctors",
    metaDescription: "Qualified and verified medical specialists",
    metaKeywords: "physicians, doctors, medical staff",
    location: "Top Menu",
    language: "English",
    content:
      "Find and schedule consultations with world-class physicians and surgeons.",
    status: "Active",
    createdAt: "2025-01-15",
  },
  {
    id: "page-4",
    title: "Blog",
    slug: "blog",
    metaDescription: "Latest health news, medical articles and hospital updates",
    metaKeywords: "health, medical news, wellness, clinical updates",
    location: "Quick Links",
    language: "English",
    content:
      "Read insightful health and wellness articles written by certified medical professionals.",
    status: "Active",
    createdAt: "2025-02-01",
  },
  {
    id: "page-5",
    title: "Contact Us",
    slug: "contact us",
    metaDescription: "Get in touch with Preclinic hospital staff and reception",
    metaKeywords: "contact, emergency, hospital phone, support",
    location: "Quick Links",
    language: "English",
    content:
      "Have questions or need emergency assistance? Reach our 24/7 patient support line.",
    status: "Active",
    createdAt: "2025-02-05",
  },
];

export const PAGE_LANGUAGE_OPTIONS: string[] = [
  "English",
  "German",
  "Arabic",
  "French",
];
