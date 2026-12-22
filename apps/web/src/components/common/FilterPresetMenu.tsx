/**
 * @fileoverview Reusable Saved Filter Presets Dropdown for EnterpriseFilterBar
 * @module components/common/FilterPresetMenu
 */

import { Bookmark, Filter, Trash2 } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@elovira/ui';

export interface ResolvedFilterPreset {
  id: string;
  name: string;
  values: Record<string, unknown>;
  isBuiltIn: boolean;
}

export interface FilterPresetMenuProps {
  presets: ResolvedFilterPreset[];
  onApplyPreset: (values: Record<string, unknown>) => void;
  onDeletePreset: (id: string) => void;
  onRequestSave?: () => void;
}

export function FilterPresetMenu({
  presets,
  onApplyPreset,
  onDeletePreset,
  onRequestSave,
}: FilterPresetMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="gap-1.5">
          <Bookmark className="h-3.5 w-3.5" />
          <span>Presets</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel className="text-xs">Saved Filter Presets</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {presets.length === 0 ? (
          <div className="px-2 py-2 text-xs text-muted-foreground">No presets saved yet</div>
        ) : (
          presets.map((preset) => (
            <div key={preset.id} className="flex items-center justify-between pr-1">
              <DropdownMenuItem
                className="flex-1 text-xs cursor-pointer"
                onClick={() => onApplyPreset(preset.values)}
              >
                <Filter className="mr-1.5 h-3 w-3 text-primary" />
                <span className="truncate">{preset.name}</span>
              </DropdownMenuItem>
              {!preset.isBuiltIn && (
                <button
                  type="button"
                  aria-label={`Delete preset ${preset.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePreset(preset.id);
                  }}
                  className="p-1 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))
        )}
        {onRequestSave && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-xs text-primary font-medium cursor-pointer"
              onClick={onRequestSave}
            >
              + Save current filters as preset
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
