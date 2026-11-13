/**
 * @file GenerateSitemapModal.tsx
 * @description Modal dialog for generating or editing XML sitemaps.
 *
 * Implements:
 * - Clean modal with title "Generate Sitemap" or "Edit Sitemap"
 * - Form validation for sitemap URL
 * - Standardized modal layout with Cancel and Submit actions
 *
 * @module features/settings/components/sitemap/GenerateSitemapModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SitemapItem } from "../../types/settings";

interface GenerateSitemapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (url: string, id?: string) => void;
  item: SitemapItem | null;
}

export const GenerateSitemapModal: React.FC<GenerateSitemapModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setUrl(item ? item.url : "");
      setError("");
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError("Sitemap URL is required");
      return;
    }
    onSave(url.trim(), item?.id);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Sitemap" : "Generate Sitemap"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="sitemap-url" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Sitemap URL <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="sitemap-url"
            type="text"
            placeholder="e.g. https://localhost/Preclinic"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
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
