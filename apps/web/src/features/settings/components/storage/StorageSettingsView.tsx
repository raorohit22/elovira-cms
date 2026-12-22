/**
 * @file StorageSettingsView.tsx
 * @description Storage settings view backed by PostgreSQL /settings with KMS encryption for AWS credentials.
 * @module features/settings/components/storage/StorageSettingsView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Settings as SettingsIcon } from "lucide-react";
import awsIcon from "@/assets/img/icons/aws.svg";
import localStorageIcon from "@/assets/img/icons/local-storage.svg";
import { Button, Switch } from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import type { StorageConfig } from "../../types/settings";
import { AwsConfigModal } from "./AwsConfigModal";

interface ApiSettingRecord {
  key: string;
  value: unknown;
  isEncrypted: boolean;
}

const DEFAULT_STORAGE: StorageConfig & { baseUrl?: string } = {
  localStorageEnabled: true,
  awsEnabled: false,
  awsAccessKey: "",
  awsSecretKey: "",
  awsBucket: "",
  awsRegion: "us-east-1",
  baseUrl: "https://s3.amazonaws.com",
};

export const StorageSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const [isAwsModalOpen, setIsAwsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const { data: settings = [] } = useQuery<ApiSettingRecord[]>({
    queryKey: ["settings", "storage"],
    queryFn: () => apiClient.get<ApiSettingRecord[]>("/settings"),
  });

  const config: StorageConfig & { baseUrl?: string } = useMemo(() => {
    const providerRow = settings.find((s) => s.key === "storage.provider")?.value as
      | Partial<StorageConfig>
      | undefined;
    const metaRow = settings.find((s) => s.key === "storage.aws_metadata")?.value as
      | { awsBucket?: string; awsRegion?: string; baseUrl?: string }
      | undefined;
    const credsRow = settings.find((s) => s.key === "storage.aws_credentials");

    return {
      ...DEFAULT_STORAGE,
      ...providerRow,
      ...metaRow,
      awsAccessKey: credsRow ? "••••••••" : "",
      awsSecretKey: credsRow ? "••••••••" : "",
    };
  }, [settings]);

  const saveProviderMutation = useMutation({
    mutationFn: (nextProvider: { localStorageEnabled: boolean; awsEnabled: boolean }) =>
      apiClient.post("/settings", {
        key: "storage.provider",
        value: nextProvider,
        isEncrypted: false,
        description: "Active storage driver toggle flags",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings", "storage"] }),
  });

  const saveAwsMutation = useMutation({
    mutationFn: async (updated: Partial<StorageConfig> & { baseUrl?: string }) => {
      await apiClient.post("/settings", {
        key: "storage.aws_metadata",
        value: {
          awsBucket: updated.awsBucket,
          awsRegion: updated.awsRegion,
          baseUrl: updated.baseUrl || "https://s3.amazonaws.com",
        },
        isEncrypted: false,
        description: "AWS S3 bucket & region configuration",
      });

      // Envelope-encrypt secret credentials server-side via EncryptionService.
      if (
        (updated.awsAccessKey && updated.awsAccessKey !== "••••••••") ||
        (updated.awsSecretKey && updated.awsSecretKey !== "••••••••")
      ) {
        await apiClient.post("/settings", {
          key: "storage.aws_credentials",
          value: {
            awsAccessKey: updated.awsAccessKey,
            awsSecretKey: updated.awsSecretKey,
          },
          isEncrypted: true,
          description: "Encrypted AWS S3 IAM access credentials",
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "storage"] });
      showFeedback("AWS S3 configuration encrypted and saved");
    },
  });

  const handleToggleLocalStorage = (checked: boolean) => {
    saveProviderMutation.mutate({
      localStorageEnabled: checked,
      awsEnabled: config.awsEnabled,
    });
    showFeedback(`Local storage ${checked ? "enabled" : "disabled"}`);
  };

  const handleToggleAws = (checked: boolean) => {
    saveProviderMutation.mutate({
      localStorageEnabled: config.localStorageEnabled,
      awsEnabled: checked,
    });
    showFeedback(`AWS storage ${checked ? "enabled" : "disabled"}`);
  };

  return (
    <div className="space-y-6 max-w-4xl elovira-flow-container">
      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 p-2 bg-slate-100 dark:bg-slate-800 rounded-xs flex items-center justify-center shrink-0">
                <img src={localStorageIcon} alt="Local Storage" className="w-7 h-7" />
              </span>
              <div>
                <h4 className="text-sm font-medium text-slate-900 dark:text-white">
                  Local Storage
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Store encrypted uploads on host disk
                </p>
              </div>
            </div>
            <Switch
              checked={config.localStorageEnabled}
              onCheckedChange={handleToggleLocalStorage}
              aria-label="Toggle Local Storage"
            />
          </div>
        </div>

        <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 p-2 bg-slate-100 dark:bg-slate-800 rounded-xs flex items-center justify-center shrink-0">
                <img src={awsIcon} alt="AWS" className="w-7 h-7" />
              </span>
              <div>
                <h4 className="text-sm font-medium text-slate-900 dark:text-white">AWS S3</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {config.awsBucket ? `Bucket: ${config.awsBucket}` : "Amazon S3 Cloud Object Storage"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setIsAwsModalOpen(true)}
                className="h-8 w-8 rounded-xs border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="AWS Settings"
              >
                <SettingsIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              </Button>
              <Switch
                checked={config.awsEnabled}
                onCheckedChange={handleToggleAws}
                aria-label="Toggle AWS Storage"
              />
            </div>
          </div>
        </div>
      </div>

      <AwsConfigModal
        isOpen={isAwsModalOpen}
        onClose={() => setIsAwsModalOpen(false)}
        config={config}
        onSave={(updated) => saveAwsMutation.mutate(updated)}
      />
    </div>
  );
};
