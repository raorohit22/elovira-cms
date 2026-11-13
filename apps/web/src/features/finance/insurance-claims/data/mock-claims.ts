/**
 * @file mock-claims.ts
 * @description Standardized mock dataset for Insurance Claims matching insurance-claims.html.
 *
 * Implements:
 * - Detailed claim records with patient avatars, insurance provider, policy number, and diagnosis
 * - Supporting documents metadata (PDFs)
 * - Timeline milestones per claim
 * - Stat summary metrics (Submitted: 42, Under Review: 23, Approved: 96, Rejected: 7, Total: 168)
 *
 * @module features/finance/insurance-claims/data/mock-claims
 */

import type { InsuranceClaim, InsuranceClaimsOverviewStats } from "../types/claim";

import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar22 from "@/assets/img/profiles/avatar-22.jpg";
import avatar25 from "@/assets/img/profiles/avatar-25.jpg";
import avatar02 from "@/assets/img/profiles/avatar-02.jpg";
import avatar03 from "@/assets/img/profiles/avatar-03.jpg";
import avatar05 from "@/assets/img/profiles/avatar-05.jpg";

export const OVERVIEW_STATS: InsuranceClaimsOverviewStats = {
  submitted: 42,
  underReview: 23,
  approved: 96,
  rejected: 7,
  total: 168,
};

export const INITIAL_CLAIMS: InsuranceClaim[] = [
  {
    id: "clm-1",
    claimNumber: "#CLM-9001",
    patient: {
      id: "pat-1",
      name: "Alberto Ripley",
      avatar: avatar06,
      email: "alberto.ripley@gmail.com",
      phone: "+1 (555) 234-5678",
    },
    insurer: "BlueShield Health",
    policyNumber: "POL-448210",
    relatedInvoice: "#INV-5521",
    amount: 1240,
    submittedOn: "27 May 2025",
    status: "Under Review",
    diagnosis: "Post-operative orthopedic rehabilitation and physiotherapy therapy sessions.",
    documents: [
      {
        id: "doc-1",
        name: "invoice-5521.pdf",
        size: "840 KB",
        type: "pdf",
        uploadedAt: "27 May 2025",
      },
      {
        id: "doc-2",
        name: "medical-report.pdf",
        size: "1.1 MB",
        type: "pdf",
        uploadedAt: "27 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "27 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Documents verified",
        date: "28 May 2025",
        status: "completed",
      },
      {
        id: "step-3",
        title: "Awaiting insurer decision",
        date: "In Progress",
        status: "current",
      },
    ],
  },
  {
    id: "clm-2",
    claimNumber: "#CLM-9000",
    patient: {
      id: "pat-2",
      name: "Susan Babin",
      avatar: avatar12,
      email: "susan.babin@gmail.com",
      phone: "+1 (555) 876-5432",
    },
    insurer: "MediCare Plus",
    policyNumber: "POL-559123",
    relatedInvoice: "#INV-5518",
    amount: 860,
    submittedOn: "26 May 2025",
    status: "Approved",
    diagnosis: "Cardiological diagnostics, stress ECG, and echocardiography checkup.",
    documents: [
      {
        id: "doc-3",
        name: "invoice-5518.pdf",
        size: "620 KB",
        type: "pdf",
        uploadedAt: "26 May 2025",
      },
      {
        id: "doc-4",
        name: "ecg-results.pdf",
        size: "950 KB",
        type: "pdf",
        uploadedAt: "26 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "26 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Documents verified",
        date: "27 May 2025",
        status: "completed",
      },
      {
        id: "step-3",
        title: "Claim approved & disbursement scheduled",
        date: "28 May 2025",
        status: "completed",
      },
    ],
  },
  {
    id: "clm-3",
    claimNumber: "#CLM-8999",
    patient: {
      id: "pat-3",
      name: "Carol Lam",
      avatar: avatar08,
      email: "carol.lam@gmail.com",
      phone: "+1 (555) 345-6789",
    },
    insurer: "SecureLife Insurance",
    policyNumber: "POL-881234",
    relatedInvoice: "#INV-5510",
    amount: 2150,
    submittedOn: "24 May 2025",
    status: "Rejected",
    diagnosis: "Elective cosmetic dental correction and crown replacement.",
    documents: [
      {
        id: "doc-5",
        name: "invoice-5510.pdf",
        size: "910 KB",
        type: "pdf",
        uploadedAt: "24 May 2025",
      },
      {
        id: "doc-6",
        name: "diagnostic-scan.pdf",
        size: "2.4 MB",
        type: "pdf",
        uploadedAt: "24 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "24 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Documents reviewed",
        date: "25 May 2025",
        status: "completed",
      },
      {
        id: "step-3",
        title: "Claim rejected (Elective procedure exclusion)",
        date: "26 May 2025",
        status: "completed",
      },
    ],
  },
  {
    id: "clm-4",
    claimNumber: "#CLM-8998",
    patient: {
      id: "pat-4",
      name: "Marsha Noland",
      avatar: avatar22,
      email: "marsha.noland@gmail.com",
      phone: "+1 (555) 456-7890",
    },
    insurer: "BlueShield Health",
    policyNumber: "POL-112345",
    relatedInvoice: "#INV-5502",
    amount: 540,
    submittedOn: "22 May 2025",
    status: "Submitted",
    diagnosis: "Comprehensive blood pathology panel and metabolic profile examination.",
    documents: [
      {
        id: "doc-7",
        name: "invoice-5502.pdf",
        size: "480 KB",
        type: "pdf",
        uploadedAt: "22 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "22 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Intake queue pending verification",
        date: "Pending",
        status: "current",
      },
    ],
  },
  {
    id: "clm-5",
    claimNumber: "#CLM-8997",
    patient: {
      id: "pat-5",
      name: "John Elsass",
      avatar: avatar25,
      email: "john.elsass@gmail.com",
      phone: "+1 (555) 567-8901",
    },
    insurer: "MediCare Plus",
    policyNumber: "POL-773491",
    relatedInvoice: "#INV-5498",
    amount: 1980,
    submittedOn: "20 May 2025",
    status: "Approved",
    diagnosis: "Laparoscopic appendectomy and subsequent inpatient recovery monitoring.",
    documents: [
      {
        id: "doc-8",
        name: "invoice-5498.pdf",
        size: "780 KB",
        type: "pdf",
        uploadedAt: "20 May 2025",
      },
      {
        id: "doc-9",
        name: "surgery-summary.pdf",
        size: "1.5 MB",
        type: "pdf",
        uploadedAt: "20 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "20 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Verification passed",
        date: "21 May 2025",
        status: "completed",
      },
      {
        id: "step-3",
        title: "Payment disbursed to hospital",
        date: "23 May 2025",
        status: "completed",
      },
    ],
  },
  {
    id: "clm-6",
    claimNumber: "#CLM-8996",
    patient: {
      id: "pat-6",
      name: "Amanda Garcia",
      avatar: avatar02,
      email: "amanda.garcia@gmail.com",
      phone: "+1 (555) 678-9012",
    },
    insurer: "SecureLife Insurance",
    policyNumber: "POL-992314",
    relatedInvoice: "#INV-5490",
    amount: 1450,
    submittedOn: "18 May 2025",
    status: "Under Review",
    diagnosis: "Magnetic resonance imaging (MRI) of lumbar spine and nerve conduction tests.",
    documents: [
      {
        id: "doc-10",
        name: "invoice-5490.pdf",
        size: "610 KB",
        type: "pdf",
        uploadedAt: "18 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "18 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Under medical review by underwriter",
        date: "In Progress",
        status: "current",
      },
    ],
  },
  {
    id: "clm-7",
    claimNumber: "#CLM-8995",
    patient: {
      id: "pat-7",
      name: "David Chen",
      avatar: avatar03,
      email: "david.chen@gmail.com",
      phone: "+1 (555) 789-0123",
    },
    insurer: "BlueShield Health",
    policyNumber: "POL-334188",
    relatedInvoice: "#INV-5482",
    amount: 720,
    submittedOn: "15 May 2025",
    status: "Approved",
    diagnosis: "Pediatric wellness examination and scheduled immunization series.",
    documents: [
      {
        id: "doc-11",
        name: "invoice-5482.pdf",
        size: "450 KB",
        type: "pdf",
        uploadedAt: "15 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "15 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Claim approved",
        date: "17 May 2025",
        status: "completed",
      },
    ],
  },
  {
    id: "clm-8",
    claimNumber: "#CLM-8994",
    patient: {
      id: "pat-8",
      name: "Rachel Ward",
      avatar: avatar05,
      email: "rachel.ward@gmail.com",
      phone: "+1 (555) 890-1234",
    },
    insurer: "MediCare Plus",
    policyNumber: "POL-661290",
    relatedInvoice: "#INV-5475",
    amount: 3100,
    submittedOn: "12 May 2025",
    status: "Approved",
    diagnosis: "Inpatient stay for acute respiratory syncytial virus treatment.",
    documents: [
      {
        id: "doc-12",
        name: "invoice-5475.pdf",
        size: "920 KB",
        type: "pdf",
        uploadedAt: "12 May 2025",
      },
    ],
    timeline: [
      {
        id: "step-1",
        title: "Claim submitted",
        date: "12 May 2025",
        status: "completed",
      },
      {
        id: "step-2",
        title: "Claim approved & reimbursed",
        date: "15 May 2025",
        status: "completed",
      },
    ],
  },
];
