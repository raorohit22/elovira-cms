/**
 * @file mock-clinical.ts
 * @description Mock data and baseline records for Clinical System (Lab & Diagnostics).
 *
 * @module features/clinical/data
 */

import type {
  ClinicalDoctor,
  ClinicalPatient,
  ImagingStudy,
  LabReport,
  LabTest,
  UploadedReport,
} from "../types/clinical";

import avatar01 from "@/assets/img/profiles/avatar-01.jpg";
import avatar02 from "@/assets/img/profiles/avatar-02.jpg";
import avatar04 from "@/assets/img/profiles/avatar-04.jpg";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar14 from "@/assets/img/profiles/avatar-14.jpg";
import avatar16 from "@/assets/img/profiles/avatar-16.jpg";
import avatar17 from "@/assets/img/profiles/avatar-17.jpg";
import avatar22 from "@/assets/img/profiles/avatar-22.jpg";
import avatar25 from "@/assets/img/profiles/avatar-25.jpg";

import studyBg01 from "@/assets/img/bg/delete-modal-bg-01.png";
import studyBg02 from "@/assets/img/bg/delete-modal-bg-02.png";

export const CLINICAL_PATIENTS: ClinicalPatient[] = [
  { id: "pat-01", name: "Alberto Ripley", avatar: avatar06, gender: "Male", age: 42 },
  { id: "pat-02", name: "Susan Babin", avatar: avatar12, gender: "Female", age: 36 },
  { id: "pat-03", name: "Carol Lam", avatar: avatar08, gender: "Female", age: 29 },
  { id: "pat-04", name: "Marsha Noland", avatar: avatar22, gender: "Female", age: 51 },
  { id: "pat-05", name: "John Elsass", avatar: avatar25, gender: "Male", age: 48 },
  { id: "pat-06", name: "Irma Armstrong", avatar: avatar17, gender: "Female", age: 62 },
  { id: "pat-07", name: "Olivia Harris", avatar: avatar14, gender: "Female", age: 34 },
  { id: "pat-08", name: "Andrew Billard", avatar: avatar02, gender: "Male", age: 45 },
  { id: "pat-09", name: "Emily Clark", avatar: avatar01, gender: "Female", age: 27 },
  { id: "pat-10", name: "John Carter", avatar: avatar04, gender: "Male", age: 39 },
  { id: "pat-11", name: "Sophia White", avatar: avatar16, gender: "Female", age: 31 },
];

export const CLINICAL_DOCTORS: ClinicalDoctor[] = [
  { id: "doc-01", name: "Dr. Michael Smith", department: "Pathology" },
  { id: "doc-02", name: "Dr. Sarah Patel", department: "Radiology" },
  { id: "doc-03", name: "Dr. James Anderson", department: "Internal Medicine" },
];

export const INITIAL_LAB_TESTS: LabTest[] = [
  {
    id: "lt-001",
    testId: "#LT-3201",
    patient: CLINICAL_PATIENTS[0],
    testName: "Complete Blood Count (CBC)",
    referredBy: "Dr. Michael Smith",
    date: "27 May 2025",
    priority: "Urgent",
    status: "Pending Collection",
    clinicalNotes: "Patient presenting with fatigue and low hemoglobin symptoms. Check white blood cell differentials.",
  },
  {
    id: "lt-002",
    testId: "#LT-3202",
    patient: CLINICAL_PATIENTS[1],
    testName: "Lipid Profile",
    referredBy: "Dr. Sarah Patel",
    date: "27 May 2025",
    priority: "Routine",
    status: "In Progress",
    clinicalNotes: "Annual cardiovascular health assessment and lipid screening panel.",
  },
  {
    id: "lt-003",
    testId: "#LT-3203",
    patient: CLINICAL_PATIENTS[2],
    testName: "Thyroid Function Test",
    referredBy: "Dr. Michael Smith",
    date: "26 May 2025",
    priority: "Routine",
    status: "Completed",
    clinicalNotes: "TSH, Free T3, Free T4 monitoring for thyroid hormone balance.",
  },
  {
    id: "lt-004",
    testId: "#LT-3204",
    patient: CLINICAL_PATIENTS[3],
    testName: "Blood Glucose (Fasting)",
    referredBy: "Dr. Sarah Patel",
    date: "26 May 2025",
    priority: "Urgent",
    status: "Sample Collected",
    clinicalNotes: "Diabetic management check. Fasting duration 10 hours confirmed.",
  },
  {
    id: "lt-005",
    testId: "#LT-3205",
    patient: CLINICAL_PATIENTS[4],
    testName: "Urinalysis",
    referredBy: "Dr. Michael Smith",
    date: "25 May 2025",
    priority: "Routine",
    status: "Completed",
    clinicalNotes: "Routine nephrology dipstick and microscopic examination.",
  },
];

export const INITIAL_LAB_REPORTS: LabReport[] = [
  {
    id: "rp-001",
    reportId: "#RP-8801",
    patient: CLINICAL_PATIENTS[2],
    testName: "Thyroid Function Test",
    reviewedBy: "Dr. Michael Smith",
    date: "26 May 2025",
    result: "Normal",
    status: "Reviewed",
    category: "Pathology",
    fileName: "thyroid-test-report.pdf",
    fileSize: "1.4 MB",
  },
  {
    id: "rp-002",
    reportId: "#RP-8802",
    patient: CLINICAL_PATIENTS[4],
    testName: "Urinalysis",
    reviewedBy: "Dr. Michael Smith",
    date: "25 May 2025",
    result: "Normal",
    status: "Pending Review",
    category: "Pathology",
    fileName: "urinalysis-analysis.pdf",
    fileSize: "850 KB",
  },
  {
    id: "rp-003",
    reportId: "#RP-8803",
    patient: CLINICAL_PATIENTS[5],
    testName: "Lipid Profile",
    reviewedBy: "Dr. Sarah Patel",
    date: "24 May 2025",
    result: "Abnormal",
    status: "Reviewed",
    category: "Pathology",
    fileName: "lipid-profile-report.pdf",
    fileSize: "2.1 MB",
  },
  {
    id: "rp-004",
    reportId: "#RP-8804",
    patient: CLINICAL_PATIENTS[6],
    testName: "Chest X-Ray",
    reviewedBy: "Dr. Sarah Patel",
    date: "23 May 2025",
    result: "Normal",
    status: "Reviewed",
    category: "Radiology",
    fileName: "chest-xray-report.pdf",
    fileSize: "3.8 MB",
  },
];

export const INITIAL_RECENT_UPLOADS: UploadedReport[] = [
  {
    id: "up-001",
    fileName: "cbc-report.pdf",
    fileType: "pdf",
    patient: CLINICAL_PATIENTS[0],
    category: "Pathology",
    uploadedTime: "2 min ago",
    status: "Processing",
    result: "Normal",
    remarks: "Automated hematology analyzer sync.",
  },
  {
    id: "up-002",
    fileName: "chest-xray.jpg",
    fileType: "image",
    patient: CLINICAL_PATIENTS[6],
    category: "Radiology",
    uploadedTime: "1 hour ago",
    status: "Uploaded",
    result: "Normal",
    remarks: "DICOM PACS export rendered as JPEG preview.",
  },
  {
    id: "up-003",
    fileName: "lipid-profile.pdf",
    fileType: "pdf",
    patient: CLINICAL_PATIENTS[5],
    category: "Pathology",
    uploadedTime: "Yesterday",
    status: "Uploaded",
    result: "Abnormal",
    remarks: "Elevated LDL cholesterol levels noted.",
  },
  {
    id: "up-004",
    fileName: "urinalysis-report.pdf",
    fileType: "pdf",
    patient: CLINICAL_PATIENTS[4],
    category: "Pathology",
    uploadedTime: "2 days ago",
    status: "Uploaded",
    result: "Normal",
    remarks: "Standard urinalysis panel completed without anomalies.",
  },
];

export const INITIAL_IMAGING_STUDIES: ImagingStudy[] = [
  {
    id: "im-001",
    studyId: "#IM-4501",
    studyName: "Chest X-Ray - PA View",
    modality: "X-Ray",
    patient: CLINICAL_PATIENTS[6],
    referredBy: "Dr. Sarah Patel",
    date: "23 May 2025",
    priority: "Routine",
    status: "Reported",
    bodyArea: "Thorax / Chest",
    indication: "Post-viral respiratory checkup. Lung fields clear, cardiothoracic ratio normal.",
    imageThumbnail: studyBg01,
  },
  {
    id: "im-002",
    studyId: "#IM-4502",
    studyName: "Brain MRI - Contrast",
    modality: "MRI",
    patient: CLINICAL_PATIENTS[7],
    referredBy: "Dr. Michael Smith",
    date: "24 May 2025",
    priority: "Urgent",
    status: "Pending Review",
    bodyArea: "Head / Brain",
    indication: "Investigate chronic migraines with visual aura. Axial T1, T2, FLAIR sequences acquired.",
    imageThumbnail: studyBg02,
  },
  {
    id: "im-003",
    studyId: "#IM-4503",
    studyName: "Abdomen CT Scan",
    modality: "CT Scan",
    patient: CLINICAL_PATIENTS[1],
    referredBy: "Dr. Sarah Patel",
    date: "22 May 2025",
    priority: "Routine",
    status: "Reported",
    bodyArea: "Abdomen / Pelvis",
    indication: "Abdominal pain evaluation. Contrast enhanced multiphase helical acquisition.",
    imageThumbnail: studyBg01,
  },
  {
    id: "im-004",
    studyId: "#IM-4504",
    studyName: "Abdominal Ultrasound",
    modality: "Ultrasound",
    patient: CLINICAL_PATIENTS[3],
    referredBy: "Dr. Michael Smith",
    date: "28 May 2025",
    priority: "Routine",
    status: "Scheduled",
    bodyArea: "Hepatobiliary / Renal",
    indication: "Routine gall bladder and renal ultrasound screening.",
    imageThumbnail: studyBg02,
  },
];
