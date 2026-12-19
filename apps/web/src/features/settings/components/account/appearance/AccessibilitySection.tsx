/**
 * @fileoverview Accessibility & Readability Preferences Section
 * @module features/settings/components/account/appearance/AccessibilitySection
 */

import React from 'react';
import { Accessibility, Contrast, Sparkles, Type } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Switch } from '@elovira/ui';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import { FONT_SCALE_OPTIONS, MOTION_OPTIONS } from '../../../constants/appearance-presets';

export const AccessibilitySection: React.FC = () => {
  const {
    reducedMotion,
    highContrast,
    fontScale,
    setReducedMotion,
    setHighContrast,
    setFontScale,
  } = useLayoutStore();

  return (
    <Card className="rounded-xs shadow-none border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Accessibility className="h-4 w-4 text-primary" />
          Accessibility & Readability
        </CardTitle>
        <CardDescription className="text-xs">
          Personal readability and motion preferences always remain configurable regardless of organization branding locks.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
            Animation & Transition Motion
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Motion preference">
            {MOTION_OPTIONS.map((opt) => {
              const selected = reducedMotion === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setReducedMotion(opt.value)}
                  className={cn(
                    'rounded-md border p-3 text-left transition-colors',
                    selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:bg-muted/50',
                  )}
                >
                  <p className="text-xs font-semibold text-foreground">{opt.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
          <div className="flex items-center justify-between gap-3 rounded-md border border-border p-3.5">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Contrast className="h-3.5 w-3.5 text-muted-foreground" />
                High Contrast Borders & Focus
              </p>
              <p className="text-[11px] text-muted-foreground">
                Strengthens input borders, muted legibility, and keyboard focus outlines.
              </p>
            </div>
            <Switch
              checked={highContrast}
              onCheckedChange={setHighContrast}
              aria-label="Toggle high contrast borders and focus"
            />
          </div>

          <div className="space-y-2 rounded-md border border-border p-3.5">
            <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Type className="h-3.5 w-3.5 text-muted-foreground" />
              Readability Text Scale
            </p>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Text readability scale">
              {FONT_SCALE_OPTIONS.map((opt) => {
                const selected = fontScale === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setFontScale(opt.value)}
                    className={cn(
                      'rounded-sm border px-2 py-1.5 text-center transition-colors',
                      selected ? 'border-primary bg-primary/10 text-primary font-semibold' : 'border-border hover:bg-muted/50',
                    )}
                  >
                    <span className="block text-xs">{opt.label}</span>
                    <span className="block text-[10px] text-muted-foreground">{opt.scaleText}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
