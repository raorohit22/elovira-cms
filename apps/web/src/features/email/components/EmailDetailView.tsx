/**
 * Email Message Thread Detail Viewer Component
 *
 * Full-screen email reader orchestrating sub-components:
 * - `DetailToolbar`: Top action bar with back button, archive, trash, mark as unread.
 * - `EmailHeaderCard`: Sender details, recipient list, delivery timestamp.
 * - `EmailBodyCard`: Sanitized message body, greeting, and `AttachmentGallery`.
 * - `ReplyBox`: Inline response editor with send button.
 *
 * @module features/email/components/EmailDetailView
 */

import React from "react";
import type { Email } from "../types/email";
import { DetailToolbar } from "./DetailToolbar";
import { EmailHeaderCard } from "./EmailHeaderCard";
import { EmailBodyCard } from "./EmailBodyCard";
import { ReplyBox } from "./ReplyBox";

/* ─── Types ────────────────────────────────────────────── */

export interface EmailDetailViewProps {
  email: Email;
  onBack: () => void;
  onSendReply?: (text: string) => void;
}

/**
 * EmailDetailView Component
 *
 * Enterprise message detail viewer orchestrating modular sub-components:
 * - DetailToolbar: Header actions, user dropdown, navigation back
 * - EmailHeaderCard: Sender details, recipients, timestamp, quick inline actions
 * - EmailBodyCard: Message content, greeting, signoff, and attachment gallery
 * - ReplyBox: Message editor using shadcn Textarea and standard actions
 *
 * Fully compliant with SOLID principles, Rule 11 (<200 lines), and Rule 22 (<300 lines).
 */
export const EmailDetailView: React.FC<EmailDetailViewProps> = ({
  email,
  onBack,
  onSendReply,
}) => {
  const [replyText, setReplyText] = React.useState("");

  /** Handles reply submission and resets input state */
  const handleSend = () => {
    if (!replyText.trim()) return;
    onSendReply?.(replyText);
    setReplyText("");
  };

  return (
    <div className="flex flex-col h-full w-full min-w-0 overflow-hidden bg-white dark:bg-slate-900">
      {/* Top Action Toolbar */}
      <DetailToolbar onBack={onBack} />

      {/* Reader Scroll Container with custom slim scrollbar */}
      <div className="flex-1 h-full min-h-0 overflow-y-auto custom-scrollbar bg-slate-50/50 dark:bg-slate-900/50">
        <div className="max-w-4xl mx-auto p-4 md:p-6 elovira-flow-container">
          {/* Email Header Card */}
          <EmailHeaderCard email={email} />

          {/* Email Body & Attachments */}
          <EmailBodyCard email={email} />

          {/* Quick Reply Composer */}
          <ReplyBox
            replyText={replyText}
            onReplyChange={setReplyText}
            onSend={handleSend}
          />
        </div>
      </div>
    </div>
  );
};
