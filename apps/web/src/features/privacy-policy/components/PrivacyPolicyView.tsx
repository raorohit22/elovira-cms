/**
 * @file PrivacyPolicyView.tsx
 * @description Privacy Policy presentation view matching privacy-policy.html.
 *
 * Implements:
 * - Enterprise legal document layout with structured sections
 * - Information We Collect (Personal, Health/Wellness, Optional)
 * - How We Use Your Information & Sharing Your Information guidelines
 * - Data Security, Data Retention, Patient Rights, and Policy Changes
 * - Quick jump section navigation and print/download action hooks
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/privacy-policy/components/PrivacyPolicyView
 */

import React, { useState } from "react";
import {
  ShieldCheck,
  Clock,
  Printer,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@elovira/ui";

interface SectionContent {
  id: string;
  title: string;
  description?: string;
  items?: Array<{
    label?: string;
    text: string;
  }>;
  paragraphs?: string[];
}

const POLICY_SECTIONS: SectionContent[] = [
  {
    id: "info-collect",
    title: "Information We Collect",
    description: "We may collect the following types of personal information:",
    items: [
      {
        label: "Personal Identifiable Information:",
        text: "Full name, Date of birth, Contact details (email address, phone number), Date of birth, Gender.",
      },
      {
        label: "Health and Wellness Information:",
        text: "Medical conditions (past and current), Allergies and medications, Diagnostic results (lab tests, imaging reports), Treatment records and progress notes.",
      },
      {
        label: "Optional Information:",
        text: "Emergency contact details, Consent forms or communication preferences.",
      },
    ],
  },
  {
    id: "how-we-use",
    title: "How We Use Your Information",
    description: "We may use the information we collect to:",
    items: [
      { text: "Register and manage your patient profile." },
      { text: "Schedule and coordinate appointments." },
      { text: "Communicate with you and your healthcare providers." },
      { text: "Track and review medical history for accurate diagnosis." },
      { text: "Identify potential allergies, interactions, or risks." },
    ],
  },
  {
    id: "sharing-info",
    title: "Sharing Your Information",
    description: "We will not sell or share your personal information with third parties except:",
    items: [
      {
        text: "Doctors, nurses, specialists, and other licensed professionals directly involved in your care.",
      },
      {
        text: "For consultation, diagnosis, treatment planning, and care coordination.",
      },
    ],
  },
  {
    id: "data-security",
    title: "Data Security",
    paragraphs: [
      "We implement appropriate technical and organizational measures to protect your personal data from unauthorized access, alteration, or disclosure. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.",
    ],
  },
  {
    id: "data-retention",
    title: "Data Retention",
    paragraphs: [
      "We will retain your personal information for as long as necessary to fulfill the purposes outlined in this policy, or as required by law.",
    ],
  },
  {
    id: "your-rights",
    title: "Your Rights",
    description: "You may have the following rights concerning your personal data:",
    items: [
      { text: "Right to Access Your Medical Records." },
      { text: "Ask for your information not to be shared with certain people." },
      { text: "The health care provider or insurance company." },
      { text: "Communication to be reached at a specific place." },
    ],
  },
  {
    id: "changes-policy",
    title: "Changes to This Policy",
    paragraphs: [
      "We may update this policy from time to time. The latest version will always be available on the platform. Continued use of the Elovira CMS platform signifies your acceptance of any updates.",
    ],
  },
];

export const PrivacyPolicyView: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>("info-collect");

  /**
   * Scrolls smoothly to a target section in the document
   */
  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /**
   * Triggers native print preview
   */
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Policy Card Wrapper */}
      <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        {/* Document Header Banner */}
        <div className="border-b border-slate-200 dark:border-slate-800 p-5 sm:p-6 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xs bg-primary/10 text-primary">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Elovira Privacy Policy
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Effective: January 1, 2026
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Last Updated: October 15, 2026
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> HIPAA Compliant
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="h-8 px-3 text-xs rounded-sm border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Policy</span>
            </Button>
          </div>
        </div>

        {/* Content Body with Quick Navigation + Text */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Introductory Abstract */}
          <div className="p-4 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            At Elovira, we value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you access and use our Elovira CMS Platform, including clinical documentation, telehealth, diagnostics, and administrative care workflows.
          </div>

          {/* Quick Anchor Bar */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xs bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            {POLICY_SECTIONS.map((sec) => (
              <Button
                key={sec.id}
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => scrollToSection(sec.id)}
                className={`h-auto px-2.5 py-1 text-xs rounded-xs font-medium ${
                  activeSection === sec.id
                    ? "bg-white dark:bg-slate-900 text-primary shadow-xs hover:bg-white dark:hover:bg-slate-900 hover:text-primary"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {sec.title}
              </Button>
            ))}
          </div>

          {/* Sections List */}
          <div className="space-y-7 divide-y divide-slate-100 dark:divide-slate-800">
            {POLICY_SECTIONS.map((section, idx) => (
              <div
                key={section.id}
                id={section.id}
                className={`scroll-mt-6 ${idx > 0 ? "pt-7" : ""}`}
              >
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-primary rounded-full inline-block" />
                  {section.title}
                </h4>

                {section.description && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-3">
                    {section.description}
                  </p>
                )}

                {section.items && (
                  <ul className="space-y-2 pl-2">
                    {section.items.map((item, itemIdx) => (
                      <li
                        key={itemIdx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 mt-2 shrink-0" />
                        <div>
                          {item.label && (
                            <span className="font-semibold text-slate-900 dark:text-white mr-1.5">
                              {item.label}
                            </span>
                          )}
                          <span>{item.text}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {section.paragraphs && (
                  <div className="space-y-2">
                    {section.paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Notice */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 Elovira Healthcare Systems. All rights reserved.</p>
          <p>
            Questions? Contact{" "}
            <a
              href="mailto:privacy@elovira.dev"
              className="text-primary hover:underline font-medium"
            >
              privacy@elovira.dev
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
