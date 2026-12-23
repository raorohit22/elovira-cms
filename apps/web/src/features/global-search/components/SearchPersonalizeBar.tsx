/**
 * @fileoverview Command Center Personalization Bar (Save Searches & Custom Keyboard Shortcut)
 * @module features/global-search/components/SearchPersonalizeBar
 */

import { useState } from 'react';
import { BookmarkPlus, Keyboard, Settings2 } from 'lucide-react';
import { Badge, Button } from '@elovira/ui';
import type {
  CommandCenterPreferences,
  GlobalSearchCategory,
} from '../types/global-search.types';

interface SearchPersonalizeBarProps {
  queryText: string;
  activeCategory: GlobalSearchCategory;
  preferences: CommandCenterPreferences;
  onSaveSearchPreset: (label: string, queryText: string, category: GlobalSearchCategory) => void;
  onUpdateShortcut: (key: string) => void;
}

const SHORTCUT_CHOICES = ['k', '/', 'p', 'j'] as const;

/** Inline personalization bar letting users bookmark recurring queries and customize Cmd/Ctrl shortcut key. */
export function SearchPersonalizeBar({
  queryText,
  activeCategory,
  preferences,
  onSaveSearchPreset,
  onUpdateShortcut,
}: SearchPersonalizeBarProps) {
  const [openConfig, setOpenConfig] = useState(false);

  const canSaveQuery = queryText.trim().length >= 2;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canSaveQuery && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onSaveSearchPreset(queryText.trim(), queryText.trim(), activeCategory)}
          className="h-6 gap-1 px-1.5 text-[11px] text-primary hover:bg-primary/10"
        >
          <BookmarkPlus className="h-3 w-3" />
          Save Search
        </Button>
      )}

      <div className="relative">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => setOpenConfig((v) => !v)}
          className="h-6 gap-1 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <Settings2 className="h-3 w-3" />
          Shortcut:
          <Badge variant="outline" className="h-4 px-1 font-mono text-[10px]">
            Ctrl+{preferences.shortcutKey.toUpperCase()}
          </Badge>
        </Button>

        {openConfig && (
          <div className="absolute bottom-8 right-0 z-30 w-56 rounded-md border border-border bg-popover p-2.5 shadow-lg">
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
              <Keyboard className="h-3 w-3 text-primary" />
              Trigger Key (Ctrl / Cmd +)
            </div>
            <div className="flex items-center gap-1.5">
              {SHORTCUT_CHOICES.map((key) => {
                const active = preferences.shortcutKey.toLowerCase() === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onUpdateShortcut(key);
                      setOpenConfig(false);
                    }}
                    className={`h-7 w-9 rounded border font-mono text-xs font-medium ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background hover:border-primary/50'
                    }`}
                  >
                    {key.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
