/**
 * @file TermsAndConditionsView.tsx
 * @description Terms & Conditions presentation view matching terms-and-conditions.html.
 *
 * Implements:
 * - Enterprise legal document layout with structured sections
 * - Acceptance of Terms, User Responsibilities, Platform Usage & HIPAA compliance
 * - Restrictions, Intellectual Property, Termination clauses
 * - Disclaimer of Warranties, Limitation of Liability, and Modifications
 * - Quick jump section navigation and print document trigger
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/terms-and-conditions/components/TermsAndConditionsView
 */

import React, { useState } from "react";
import {
  FileClock,
  Printer,
  Calendar,
  Clock,
  Scale,
} from "lucide-react";
import { Button } from "@elovira/ui";

interface TermsSection {
  id: string;
  title: string;
  description?: string;
  items?: string[];
  paragraphs?: string[];
}

const TERMS_SECTIONS: TermsSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    paragraphs: [
      "By accessing or using the Elovira CMS platform, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions, including our Privacy Policy. If you do not agree with any part of these terms, you must not access or use the platform.",
    ],
  },
  {
    id: "responsibilities",
    title: "User Responsibilities",
    description: "Users of the platform must adhere to the following responsibilities:",
    items: [
      "Provide Accurate Information.",
      "Maintain Account Security.",
      "Use the Platform Appropriately.",
      "Respect Privacy and Confidentiality.",
      "Compliance with Laws and Policies.",
    ],
  },
  {
    id: "platform-usage",
    title: "Platform Usage",
    paragraphs: [
      "The Elovira CMS platform allows you to manage patient data, schedule appointments, review medical records, and perform other clinical and administrative functions. You are responsible for ensuring the accuracy, completeness, and lawful handling of all information entered into the system, including compliance with applicable healthcare regulations and privacy standards such as HIPAA.",
    ],
  },
  {
    id: "restrictions",
    title: "Restrictions",
    description: "You agree not to:",
    items: [
      "Do not access any data, systems, or features that you are not explicitly authorized to use.",
      "Do not share login credentials or allow unauthorized users to access the platform under your account.",
      "Do not enter, upload, or store false, misleading, or fabricated patient or medical data.",
      "Do not modify or delete records without proper authorization or clinical justification.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property",
    paragraphs: [
      "All content, software, designs, and materials associated with the Elovira CMS platform — including but not limited to user interfaces, workflows, branding, documentation, and proprietary tools — are the exclusive property of Elovira CMS or its licensors.",
    ],
  },
  {
    id: "termination",
    title: "Termination",
    description:
      "We reserve the right to suspend, restrict, or permanently terminate your access to the Elovira CMS platform at any time, with or without prior notice, if:",
    items: [
      "You violate any part of these Terms and Conditions.",
      "You misuse the platform or engage in unauthorized or unlawful activity.",
      "You compromise the security, integrity, or confidentiality of patient or system data.",
      "Required by law or regulatory authorities.",
      "Your actions interfere with normal platform operations or the delivery of care.",
    ],
  },
  {
    id: "disclaimer",
    title: "Disclaimer of Warranties",
    paragraphs: [
      'The Elovira CMS platform is provided on an "as is" and "as available" basis. We make no guarantees that the platform will operate without interruptions, delays, errors, or security vulnerabilities.',
    ],
  },
  {
    id: "limitation",
    title: "Limitation of Liability",
    paragraphs: [
      "In no event shall Elovira CMS, its affiliates, developers, or service providers be liable for any direct, indirect, incidental, special, punitive, or consequential damages arising out of or related to your use of the platform.",
    ],
  },
  {
    id: "modifications",
    title: "Modifications to Terms",
    paragraphs: [
      "We reserve the right to modify or update these Terms and Conditions at any time. Any changes will be posted on this page with a revised effective date. It is your responsibility to review these terms periodically to stay informed of any updates.",
    ],
  },
];

export const TermsAndConditionsView: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>("acceptance");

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
      {/* Terms Card Wrapper */}
      <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        {/* Document Header Banner */}
        <div className="border-b border-slate-200 dark:border-slate-800 p-5 sm:p-6 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xs bg-primary/10 text-primary">
                <FileClock className="w-5 h-5" />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Elovira Terms & Conditions
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Effective: January 1, 2026
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Last Revised: October 15, 2026
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                <Scale className="w-3.5 h-3.5 text-primary" /> Version 2.4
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
              <span>Print Terms</span>
            </Button>
          </div>
        </div>

        {/* Content Body with Quick Navigation + Text */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Introductory Abstract */}
          <div className="p-4 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            These terms and conditions govern your use of the Elovira CMS platform, which provides digital tools for managing healthcare operations, including patient intake, scheduling, medical recordkeeping, and communication. By accessing or using this platform, you agree to abide by these terms and all applicable laws and regulations, including those related to patient privacy and data protection. If you do not agree with any part of these terms, you should not use the platform.
          </div>

          {/* Quick Anchor Bar */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xs bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            {TERMS_SECTIONS.map((sec) => (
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
            {TERMS_SECTIONS.map((section, idx) => (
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
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {item}
                        </span>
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
            Legal questions? Contact{" "}
            <a
              href="mailto:legal@elovira.dev"
              className="text-primary hover:underline font-medium"
            >
              legal@elovira.dev
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
