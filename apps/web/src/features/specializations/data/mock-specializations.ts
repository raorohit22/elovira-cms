/**
 * @file mock-specializations.ts
 * @description Initial mock data for medical specializations matching specializations.html.
 *
 * @module features/specializations/data
 */

import type { Specialization } from "../types/specialization";
import spec01 from "@/assets/img/doctors/specialization-01.jpg";
import spec02 from "@/assets/img/doctors/specialization-02.jpg";
import spec03 from "@/assets/img/doctors/specialization-03.jpg";
import spec04 from "@/assets/img/doctors/specialization-04.jpg";
import spec05 from "@/assets/img/doctors/specialization-05.jpg";
import spec06 from "@/assets/img/doctors/specialization-06.jpg";
import spec07 from "@/assets/img/doctors/specialization-07.jpg";
import spec08 from "@/assets/img/doctors/specialization-08.jpg";
import spec09 from "@/assets/img/doctors/specialization-09.jpg";
import spec10 from "@/assets/img/doctors/specialization-10.jpg";

export const INITIAL_SPECIALIZATIONS: Specialization[] = [
  {
    id: "spec-001",
    name: "General Medicine",
    description: "Comprehensive primary care, chronic condition management, and diagnostics.",
    image: spec01,
    createdDate: "22 Apr 2025",
    doctorCount: 20,
    status: "Active",
  },
  {
    id: "spec-002",
    name: "Dentistry",
    description: "Oral healthcare, prophylaxis, dental restorations, and maxillofacial surgery.",
    image: spec02,
    createdDate: "12 Apr 2025",
    doctorCount: 15,
    status: "Inactive",
  },
  {
    id: "spec-003",
    name: "Ophthalmology",
    description: "Vision correction, ophthalmic surgery, cataract removal, and retinal therapies.",
    image: spec03,
    createdDate: "01 Apr 2025",
    doctorCount: 10,
    status: "Active",
  },
  {
    id: "spec-004",
    name: "Radiology",
    description: "Diagnostic medical imaging, X-ray, magnetic resonance imaging, and ultrasounds.",
    image: spec04,
    createdDate: "05 Mar 2025",
    doctorCount: 13,
    status: "Active",
  },
  {
    id: "spec-005",
    name: "Physiotherapy",
    description: "Physical rehabilitation, musculoskeletal recovery, and kinetic mobility restoration.",
    image: spec05,
    createdDate: "20 Mar 2025",
    doctorCount: 17,
    status: "Active",
  },
  {
    id: "spec-006",
    name: "Cardiology",
    description: "Cardiovascular health, coronary screening, echocardiography, and arrhythmia care.",
    image: spec06,
    createdDate: "01 Mar 2025",
    doctorCount: 20,
    status: "Active",
  },
  {
    id: "spec-007",
    name: "Dermatology",
    description: "Cutaneous diagnosis, allergy skin scratch tests, and aesthetic dermatologic care.",
    image: spec07,
    createdDate: "15 Feb 2025",
    doctorCount: 25,
    status: "Inactive",
  },
  {
    id: "spec-008",
    name: "Pathology",
    description: "Laboratory diagnostics, hematology, histological biopsy analysis, and serology.",
    image: spec08,
    createdDate: "09 Feb 2025",
    doctorCount: 15,
    status: "Active",
  },
  {
    id: "spec-009",
    name: "ENT",
    description: "Otolaryngology, auditory therapies, sinus procedures, and laryngeal treatments.",
    image: spec09,
    createdDate: "01 Feb 2025",
    doctorCount: 19,
    status: "Active",
  },
  {
    id: "spec-010",
    name: "Nutrition",
    description: "Clinical dietary regimens, metabolic optimization, and weight management programs.",
    image: spec10,
    createdDate: "12 Jan 2025",
    doctorCount: 24,
    status: "Active",
  },
];
