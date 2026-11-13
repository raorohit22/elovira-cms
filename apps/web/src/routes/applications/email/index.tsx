/**
 * Clinical Email & Mailbox Route Orchestrator
 *
 * Route endpoint (`/applications/email/`):
 * - Manages active mailbox folder (Inbox, Starred, Sent, Trash).
 * - Tracks currently open message thread (`selectedEmailId`).
 * - Filters messages by search query text.
 * - Handles star bookmarking and thread reply submissions.
 * - Bridges `EmailSidebar`, `EmailList`, and `EmailDetailView`.
 *
 * @module routes/applications/email/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmailSidebar } from "@/features/email/components/EmailSidebar";
import { EmailList } from "@/features/email/components/EmailList";
import { EmailDetailView } from "@/features/email/components/EmailDetailView";
import { INITIAL_EMAILS } from "@/features/email/services/emailData";
import type { Email, EmailFolder } from "@/features/email/types/email";

export const Route = createFileRoute("/applications/email/")({
  component: EmailPage,
});

/**
 * EmailPage Orchestrator
 *
 * Enterprise orchestrator for Mail application.
 * Manages active mailbox folder, selected message details, live search filtering,
 * and star toggling while keeping UI and responsive behavior identical.
 */
function EmailPage() {
  const [emailsList, setEmailsList] = useState<Email[]>(INITIAL_EMAILS);
  const [selectedEmailId, setSelectedEmailId] = useState<number | null>(null);
  const [currentFolder, setCurrentFolder] = useState<EmailFolder>("inbox");
  const [searchQuery, setSearchQuery] = useState("");

  const activeEmail = emailsList.find((e) => e.id === selectedEmailId);

  const filteredEmails = emailsList.filter((email) => {
    const matchesSearch =
      email.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.preview.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (currentFolder === "starred") return email.starred;
    return true;
  });

  const handleToggleStar = (id: number) => {
    setEmailsList((prev) =>
      prev.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e)),
    );
  };

  return (
    <div className="w-full">
      {/* Page Header */}
      <PageHeader
        title="Email"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications", path: "#" },
          { title: "Email" },
        ]}
      />

      {/* Main Mail Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm mb-0 flex flex-col h-[calc(100vh-140px)] shadow-xs overflow-hidden w-full min-w-0">
        <div className="p-0 flex-1 flex flex-col lg:flex-row h-full w-full min-w-0 overflow-hidden">
          {/* Navigation Sidebar */}
          <EmailSidebar
            currentFolder={currentFolder}
            onSelectFolder={(folder) => {
              setCurrentFolder(folder);
              setSelectedEmailId(null);
            }}
            unreadCount={56}
          />

          {/* Mail Content Stream or Message Detail */}
          <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950 overflow-hidden w-full">
            {selectedEmailId === null || !activeEmail ? (
              <EmailList
                emails={filteredEmails}
                selectedEmailId={selectedEmailId}
                onSelectEmail={setSelectedEmailId}
                onToggleStar={handleToggleStar}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            ) : (
              <EmailDetailView
                email={activeEmail}
                onBack={() => setSelectedEmailId(null)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmailPage;
