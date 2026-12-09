/**
 * @file TestMailModal.tsx
 * @description Live SMTP/SendGrid test email trigger wired to `POST /notifications/omnichannel/test-email`.
 * @module features/settings/components/system/email-settings/TestMailModal
 */

import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { apiClient } from "@/lib/api-client";

interface TestMailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TestMailModal: React.FC<TestMailModalProps> = ({ isOpen, onClose }) => {
  const qc = useQueryClient();
  const [emailAddress, setEmailAddress] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (isOpen) setEmailAddress("");
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAddress.trim()) {
      toast.error("Please enter a destination email address");
      return;
    }
    setSending(true);
    try {
      const res = await apiClient.post<{ provider: string }>("/notifications/omnichannel/test-email", {
        to: emailAddress.trim(),
      });
      toast.success(`Test email delivered via ${res.provider}`);
      qc.invalidateQueries({ queryKey: ["omnichannel", "logs"] });
      onClose();
    } catch (err) {
      toast.error((err as Error).message || "SMTP delivery failed — verify host and credentials");
      qc.invalidateQueries({ queryKey: ["omnichannel", "logs"] });
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send Verification Email" className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">
            Recipient Email Address <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="email"
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            placeholder="clinician@elovira.dev"
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8 px-4">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={sending} className="text-xs h-8 px-4 bg-primary text-white">
            {sending ? "Sending..." : "Send Test Email"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
