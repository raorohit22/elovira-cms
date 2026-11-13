import React from "react";
import type { Email } from "../types/email";
import { AttachmentGallery } from "./AttachmentGallery";

export interface EmailBodyCardProps {
  email: Email;
}

/**
 * EmailBodyCard Component
 *
 * Renders the primary email textual content, greeting, signoff,
 * and attachment gallery if attachments exist.
 */
export const EmailBodyCard: React.FC<EmailBodyCardProps> = ({ email }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 sm:p-6 mb-4 shadow-xs">
      <h5 className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base mb-3">
        Dear James,
      </h5>

      <div className="space-y-3.5 text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
        <p>
          I am writing to request a meeting to discuss the progress and next steps
          for Project. We have reached a critical milestone, and I believe a
          discussion will help align our efforts and ensure we are on track to meet
          our goals.
        </p>
        <p>
          I am available on Tuesday and Thursday afternoons, but I am flexible and
          can adjust to a time that suits you best.
        </p>
        <p>Looking forward to your response.</p>
        <p className="pt-2">
          Best regards,
          <br />
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {email.sender}
          </span>
        </p>
      </div>

      {/* Attachments Section */}
      {email.attachments && <AttachmentGallery count={3} />}
    </div>
  );
};
