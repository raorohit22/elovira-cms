/**
 * @file AwsConfigModal.tsx
 * @description AWS S3 storage configuration modal matching add_storage modal in storage-settings.html.
 *
 * Implements:
 * - Credentials configuration: Access Key, Secret Key, Bucket Name, Region, Base URL
 * - Form validation with required fields
 * - Enterprise styling with rounded-xs inputs, rounded-sm buttons
 *
 * @module features/settings/components/storage/AwsConfigModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Label,
} from "@elovira/ui";
import type { StorageConfig } from "../../types/settings";

interface AwsConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: StorageConfig;
  onSave: (updatedConfig: Partial<StorageConfig>) => void;
}

export const AwsConfigModal: React.FC<AwsConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="AWS" className="max-w-md">
    {isOpen ? (
      <AwsConfigForm onClose={onClose} config={config} onSave={onSave} />
    ) : null}
  </Modal>
);

const AwsConfigForm: React.FC<Omit<AwsConfigModalProps, "isOpen">> = ({
  onClose,
  config,
  onSave,
}) => {
  const [accessKey, setAccessKey] = useState(config.awsAccessKey || "");
  const [secretKey, setSecretKey] = useState(config.awsSecretKey || "");
  const [bucket, setBucket] = useState(config.awsBucket || "");
  const [region, setRegion] = useState(config.awsRegion || "us-east-1");
  const [baseUrl, setBaseUrl] = useState("https://s3.amazonaws.com");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!accessKey.trim()) newErrors.accessKey = "AWS Access Key is required";
    if (!secretKey.trim()) newErrors.secretKey = "Secret Key is required";
    if (!bucket.trim()) newErrors.bucket = "Bucket Name is required";
    if (!region.trim()) newErrors.region = "Region is required";
    if (!baseUrl.trim()) newErrors.baseUrl = "Base URL is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      awsAccessKey: accessKey.trim(),
      awsSecretKey: secretKey.trim(),
      awsBucket: bucket.trim(),
      awsRegion: region.trim(),
    });
    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <Label htmlFor="aws-key" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            AWS Access Key <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="aws-key"
            type="text"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            className="h-8.5 text-xs rounded-xs font-mono"
            placeholder="AKIA..."
          />
          {errors.accessKey && <p className="text-[11px] text-rose-500">{errors.accessKey}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="aws-secret" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Secret Key <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="aws-secret"
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            className="h-8.5 text-xs rounded-xs font-mono"
            placeholder="Enter secret key..."
          />
          {errors.secretKey && <p className="text-[11px] text-rose-500">{errors.secretKey}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="aws-bucket" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Bucket Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="aws-bucket"
            type="text"
            value={bucket}
            onChange={(e) => setBucket(e.target.value)}
            className="h-8.5 text-xs rounded-xs"
            placeholder="elovira-clinical-storage"
          />
          {errors.bucket && <p className="text-[11px] text-rose-500">{errors.bucket}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="aws-region" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Region <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="aws-region"
            type="text"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-8.5 text-xs rounded-xs"
            placeholder="us-east-1"
          />
          {errors.region && <p className="text-[11px] text-rose-500">{errors.region}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="aws-base-url" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Base URL <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="aws-base-url"
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="h-8.5 text-xs rounded-xs"
            placeholder="https://s3.amazonaws.com"
          />
          {errors.baseUrl && <p className="text-[11px] text-rose-500">{errors.baseUrl}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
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
  );
};
