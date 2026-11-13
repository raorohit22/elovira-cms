/**
 * @file mock-gallery.ts
 * @description Mock data records for Gallery matching gallery.html.
 *
 * Implements:
 * - 15 authentic gallery images with categories and titles
 *
 * @module features/gallery/data/mock-gallery
 */

import gallery01 from "@/assets/img/gallery/gallery-01.jpg";
import gallery02 from "@/assets/img/gallery/gallery-02.jpg";
import gallery03 from "@/assets/img/gallery/gallery-03.jpg";
import gallery04 from "@/assets/img/gallery/gallery-04.jpg";
import gallery05 from "@/assets/img/gallery/gallery-05.jpg";
import gallery06 from "@/assets/img/gallery/gallery-06.jpg";
import gallery07 from "@/assets/img/gallery/gallery-07.jpg";
import gallery08 from "@/assets/img/gallery/gallery-08.jpg";
import gallery09 from "@/assets/img/gallery/gallery-09.jpg";
import gallery10 from "@/assets/img/gallery/gallery-10.jpg";
import gallery11 from "@/assets/img/gallery/gallery-11.jpg";
import gallery12 from "@/assets/img/gallery/gallery-12.jpg";
import gallery13 from "@/assets/img/gallery/gallery-13.jpg";
import gallery14 from "@/assets/img/gallery/gallery-14.jpg";
import gallery15 from "@/assets/img/gallery/gallery-15.jpg";
import type { GalleryItem } from "../types/gallery";

export const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Operating Theater Suite",
    category: "Surgery",
    src: gallery01,
  },
  {
    id: "gal-2",
    title: "Intensive Care Ward",
    category: "Patient Care",
    src: gallery02,
  },
  {
    id: "gal-3",
    title: "MRI Diagnostic System",
    category: "Diagnostics",
    src: gallery03,
  },
  {
    id: "gal-4",
    title: "Hospital Main Lobby",
    category: "Facilities",
    src: gallery04,
  },
  {
    id: "gal-5",
    title: "Emergency Trauma Bay",
    category: "Facilities",
    src: gallery05,
  },
  {
    id: "gal-6",
    title: "Digital X-Ray Center",
    category: "Diagnostics",
    src: gallery06,
  },
  {
    id: "gal-7",
    title: "Pediatric Care Room",
    category: "Patient Care",
    src: gallery07,
  },
  {
    id: "gal-8",
    title: "Cardiology Monitoring Station",
    category: "Diagnostics",
    src: gallery08,
  },
  {
    id: "gal-9",
    title: "Laparoscopic Surgery Unit",
    category: "Surgery",
    src: gallery09,
  },
  {
    id: "gal-10",
    title: "Inpatient Private Suite",
    category: "Patient Care",
    src: gallery10,
  },
  {
    id: "gal-11",
    title: "Pathology Analytical Lab",
    category: "Diagnostics",
    src: gallery11,
  },
  {
    id: "gal-12",
    title: "Ambulance Emergency Dispatch",
    category: "Facilities",
    src: gallery12,
  },
  {
    id: "gal-13",
    title: "Physical Rehabilitation Center",
    category: "Patient Care",
    src: gallery13,
  },
  {
    id: "gal-14",
    title: "Pharmacy Dispensation Wing",
    category: "Facilities",
    src: gallery14,
  },
  {
    id: "gal-15",
    title: "Specialized Orthopedic OT",
    category: "Surgery",
    src: gallery15,
  },
];
