/**
 * @file mock-faq.ts
 * @description Mock data records for FAQ matching faq.html.
 *
 * Implements:
 * - 10 authentic FAQ items spanning General, Prescriptions, Treatment, Clinic Policies, and Wellness
 *
 * @module features/content/faq/data/mock-faq
 */

import type { FaqItem } from "../types/faq";

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "What services does your clinic offer?",
    answer:
      "We provide a comprehensive range of services, including preventive care, diagnostics, treatment for acute and chronic conditions, vaccinations, and wellness counseling.",
    category: "General",
  },
  {
    id: "faq-2",
    question: "Do you accept walk-in patients?",
    answer:
      "Yes, we accept walk-in patients for urgent care needs. However, scheduling an appointment is recommended to reduce waiting times.",
    category: "General",
  },
  {
    id: "faq-3",
    question: "What should I bring to my appointment?",
    answer:
      "Please bring a valid ID, your insurance card, a list of current medications, and any relevant medical records.",
    category: "General",
  },
  {
    id: "faq-4",
    question: "How do I cancel or reschedule my appointment?",
    answer:
      "To cancel or reschedule, please call our office at least 24 hours in advance to avoid any cancellation fees.",
    category: "General",
  },
  {
    id: "faq-5",
    question: "What medical services do you provide?",
    answer:
      "We offer a range of services including preventive care, chronic disease management, vaccinations, pediatric care, and minor surgical procedures.",
    category: "General",
  },
  {
    id: "faq-6",
    question: "Do you offer telemedicine consultations?",
    answer:
      "Yes, we provide telemedicine services for certain non-emergency conditions. Please contact our office to determine if your condition is suitable for a virtual visit.",
    category: "Prescriptions",
  },
  {
    id: "faq-7",
    question: "Are laboratory services available on-site?",
    answer:
      "Yes, we have an on-site laboratory for blood tests, urinalysis, and other diagnostic services.",
    category: "Treatment",
  },
  {
    id: "faq-8",
    question: "Which insurance plans do you accept?",
    answer:
      "We accept most major insurance plans. Please visit our website or call our billing department to confirm if we accept your specific plan.",
    category: "Clinic Policies",
  },
  {
    id: "faq-9",
    question: "How do I access the patient portal?",
    answer:
      "You can access the patient portal by visiting our website and clicking on the 'Patient Portal' link. First-time users will need to register using their email address and a provided access code.",
    category: "Wellness",
  },
  {
    id: "faq-10",
    question: "What should I do in case of a medical emergency?",
    answer:
      "If you are experiencing a life-threatening emergency, call 911 or go to the nearest emergency room immediately.",
    category: "Wellness",
  },
];
