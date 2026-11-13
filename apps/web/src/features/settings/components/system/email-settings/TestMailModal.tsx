/**
 * @file TestMailModal.tsx
 * @description Modal for sending a test email. Matches the test_mail modal in email-settings.html.
 *
 * @module features/settings/components/system/email-settings/TestMailModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TestMailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TestMailModal: React.FC<TestMailModalProps> = ({ isOpen, onClose }) => {
  const [emailAddress, setEmailAddress] = useState("");

  // Reset form state when modal opens
  useEffect(() => {
    if (isOpen) {
      setEmailAddress("");
    }
  }, [isOpen]);

  /** Handle form submission */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Test Mail" className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Email Address <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="email"
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            Submit
          </Button>
        </div>
      </form>
    </Modal>
  );
};
