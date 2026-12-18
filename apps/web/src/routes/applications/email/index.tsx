/**
 * Clinical Email & Mailbox Route Orchestrator wired cleanly to `/clinic/workspace/emails`.
 * @module routes/applications/email/index
 */

import { useMemo, useState } from "react";
import { toast } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { EmailSidebar } from "@/features/email/components/EmailSidebar";
import { EmailList } from "@/features/email/components/EmailList";
import { EmailDetailView } from "@/features/email/components/EmailDetailView";
import type { Email, EmailFolder } from "@/features/email/types/email";
import { useEmailMutations, useEmails } from "@/lib/hooks/use-workspace";
import { useAuthStore } from "@/store/auth";

function EmailPage() {
  const user = useAuthStore((s) => s.user);
  const { data: apiEmails = [], refetch } = useEmails();
  const { createEmail, updateEmail } = useEmailMutations();

  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [currentFolder, setCurrentFolder] = useState<EmailFolder>("inbox");
  const [searchQuery, setSearchQuery] = useState("");

  const emailsList = useMemo<Email[]>(
    () =>
      apiEmails.map((e) => ({
        ...e,
        color: e.color || "bg-primary",
      })),
    [apiEmails],
  );

  const activeEmail = emailsList.find((e) => e.id === selectedEmailId);
  const unreadInboxCount = emailsList.filter(
    (e) => e.unread && (e.folder || "inbox").toLowerCase() === "inbox",
  ).length;

  const filteredEmails = useMemo(
    () =>
      emailsList.filter((email) => {
        const matchesSearch =
          email.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
          email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          email.preview.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;
        if (currentFolder === "starred") return email.starred;
        if (currentFolder === "all") return true;
        return (email.folder || "inbox").toLowerCase() === currentFolder;
      }),
    [emailsList, searchQuery, currentFolder],
  );

  const handleSelectEmail = (id: string) => {
    setSelectedEmailId(id);
    const target = emailsList.find((e) => e.id === id);
    if (target?.unread) {
      updateEmail.mutate({ id, unread: false });
    }
  };

  const handleToggleStar = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = emailsList.find((item) => item.id === id);
    if (!target) return;
    try {
      await updateEmail.mutateAsync({ id, starred: !target.starred });
    } catch {
      toast.error("Failed to update star status");
    }
  };

  const handleSendReply = async (text: string) => {
    if (!activeEmail || !text.trim()) return;
    try {
      await createEmail.mutateAsync({
        folder: "sent",
        sender: user?.fullName || "Clinic Staff",
        from: user?.email || "",
        to: activeEmail.from || activeEmail.sender,
        subject: `Re: ${activeEmail.subject}`,
        body: text.trim(),
      });
      toast.success("Reply sent");
    } catch {
      toast.error("Failed to send reply");
    }
  };

  return (
    <div className="w-full">
      <PageHeader
        title="Email"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications", path: "#" },
          { title: "Email" },
        ]}
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm mb-0 flex flex-col h-[calc(100vh-140px)] shadow-xs overflow-hidden w-full min-w-0">
        <div className="p-0 flex-1 flex flex-col lg:flex-row h-full w-full min-w-0 overflow-hidden">
          <EmailSidebar
            currentFolder={currentFolder}
            onSelectFolder={(folder) => {
              setCurrentFolder(folder);
              setSelectedEmailId(null);
            }}
            unreadCount={unreadInboxCount}
            emails={emailsList}
          />

          <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950 overflow-hidden w-full">
            {selectedEmailId === null || !activeEmail ? (
              <EmailList
                emails={filteredEmails}
                selectedEmailId={selectedEmailId}
                onSelectEmail={handleSelectEmail}
                onToggleStar={handleToggleStar}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onRefresh={() => refetch()}
              />
            ) : (
              <EmailDetailView
                email={activeEmail}
                onBack={() => setSelectedEmailId(null)}
                onSendReply={handleSendReply}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmailPage;
