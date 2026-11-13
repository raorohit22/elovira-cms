/**
 * @file EmailProviderModal.tsx
 * @description Modal for configuring email provider settings (PHP Mailer / SMTP / SendGrid).
 * Matches the modal forms from email-settings.html.
 *
 * @module features/settings/components/system/email-settings/EmailProviderModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Configuration fields vary per provider type */
interface EmailProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  providerName: string;
  /** Which field set to display based on provider type */
  providerType: "php-mailer" | "smtp" | "send-grid";
}

export const EmailProviderModal: React.FC<EmailProviderModalProps> = ({
  isOpen,
  onClose,
  providerName,
  providerType,
}) => {
  const [fromEmail, setFromEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [fromName, setFromName] = useState("");
  const [emailHost, setEmailHost] = useState("");
  const [port, setPort] = useState("");

  // Reset form state when modal opens
  useEffect(() => {
    if (isOpen) {
      setFromEmail("");
      setEmailPassword("");
      setFromName("");
      setEmailHost("");
      setPort("");
    }
  }, [isOpen]);

  /** Handle form submission */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={providerName} className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* From Email Address - common to all providers */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            From Email Address <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={fromEmail}
            onChange={(e) => setFromEmail(e.target.value)}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        </div>

        {/* Email Password - common to PHP Mailer and SMTP */}
        {(providerType === "php-mailer" || providerType === "smtp") && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Password <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="password"
              value={emailPassword}
              onChange={(e) => setEmailPassword(e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        {/* From Email Name - PHP Mailer only */}
        {providerType === "php-mailer" && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              From Email Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        {/* Email Host - SMTP only */}
        {providerType === "smtp" && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Host <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={emailHost}
              onChange={(e) => setEmailHost(e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        {/* Port - SMTP only */}
        {providerType === "smtp" && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Port <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              value={port}
              onChange={(e) => setPort(e.target.value)}
              className="h-9 text-xs rounded-xs"
            />
          </div>
        )}

        {/* Action buttons */}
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
