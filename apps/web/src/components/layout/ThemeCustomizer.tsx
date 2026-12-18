/**
 * Theme & Layout Customization Drawer Panel
 *
 * Uses shared `@elovira/ui` Sheet, Accordion, and Button primitives with typed layout tokens.
 *
 * @module components/layout/ThemeCustomizer
 */

import { X, Settings, Check, Sun, Moon, RefreshCw } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@elovira/ui';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import {
  GRADIENT_SIDEBAR_COLORS,
  GRADIENT_TOPBAR_COLORS,
  LAYOUT_OPTIONS,
  SOLID_SIDEBAR_COLORS,
  SOLID_TOPBAR_COLORS,
  THEME_COLORS,
} from './theme-presets';

export function ThemeCustomizer() {
  const {
    themeMode,
    layoutMode,
    sidebarColor,
    topbarColor,
    themeColor,
    customizerOpen,
    toggleCustomizer,
    setThemeMode,
    setLayoutMode,
    setSidebarColor,
    setTopbarColor,
    setThemeColor,
    resetTheme,
  } = useLayoutStore();

  return (
    <>
      <div className="fixed right-0 top-[50%] z-40 -translate-y-1/2 max-lg:hidden">
        <Button
          type="button"
          onClick={toggleCustomizer}
          size="icon"
          aria-label="Open Theme Customizer"
          className="rounded-l-md rounded-r-none shadow-lg transition-transform hover:scale-105 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Settings className="h-5 w-5 animate-spin-slow" />
        </Button>
      </div>

      <Sheet
        open={customizerOpen}
        onOpenChange={(open) => {
          if (open !== customizerOpen) toggleCustomizer();
        }}
      >
        <SheetContent
          side="right"
          showCloseButton={false}
          className="flex w-[350px] flex-col gap-0 p-0 sm:max-w-[350px]"
        >
          <SheetHeader className="flex flex-row items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
            <SheetTitle className="text-base font-semibold text-primary-foreground">
              Theme Customizer
            </SheetTitle>
            <Button
              type="button"
              onClick={toggleCustomizer}
              variant="ghost"
              size="icon-sm"
              aria-label="Close Theme Customizer"
              className="rounded-full text-primary-foreground hover:bg-white/20 hover:text-primary-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4">
            <Accordion
              type="multiple"
              defaultValue={['color-mode', 'layout', 'sidebar', 'topbar', 'theme']}
              className="w-full"
            >
              <AccordionItem value="color-mode" className="mb-4 overflow-hidden rounded-lg border border-border border-b-0 bg-card">
                <AccordionTrigger className="bg-muted/30 px-4 py-3 font-semibold hover:no-underline">
                  Color Mode
                </AccordionTrigger>
                <AccordionContent className="border-t border-border p-4 pt-2">
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      onClick={() => setThemeMode('light')}
                      variant="outline"
                      className={cn(
                        'h-10 gap-2',
                        themeMode === 'light' ? 'border-primary bg-primary/5 text-primary' : 'hover:bg-muted',
                      )}
                    >
                      <Sun className="h-4 w-4" /> Light
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setThemeMode('dark')}
                      variant="outline"
                      className={cn(
                        'h-10 gap-2',
                        themeMode === 'dark' ? 'border-primary bg-primary/5 text-primary' : 'hover:bg-muted',
                      )}
                    >
                      <Moon className="h-4 w-4" /> Dark
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="layout" className="mb-4 overflow-hidden rounded-lg border border-border border-b-0 bg-card">
                <AccordionTrigger className="bg-muted/30 px-4 py-3 font-semibold hover:no-underline">
                  Select Layouts
                </AccordionTrigger>
                <AccordionContent className="border-t border-border p-4 pt-2">
                  <div className="grid grid-cols-3 gap-3">
                    {LAYOUT_OPTIONS.map((layout) => (
                      <Button
                        key={layout.value}
                        type="button"
                        variant="ghost"
                        onClick={() => setLayoutMode(layout.value)}
                        className="group h-auto flex-col gap-2 p-1 hover:bg-transparent"
                      >
                        <div
                          className={cn(
                            'relative flex w-full justify-center overflow-hidden rounded-md border-2 p-1 transition-all',
                            layoutMode === layout.value
                              ? 'border-primary'
                              : 'border-border group-hover:border-primary/50',
                          )}
                        >
                          <img src={layout.img} alt={layout.label} className="w-full" />
                          {layoutMode === layout.value && (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium">{layout.label}</span>
                      </Button>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="sidebar" className="mb-4 overflow-hidden rounded-lg border border-border border-b-0 bg-card">
                <AccordionTrigger className="bg-muted/30 px-4 py-3 font-semibold hover:no-underline">
                  Sidebar Color
                </AccordionTrigger>
                <AccordionContent className="border-t border-border p-4 pt-2">
                  <h6 className="mb-2 text-sm font-medium">Solid Colors</h6>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {SOLID_SIDEBAR_COLORS.map((color) => (
                      <Button
                        key={color.value}
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label={`Sidebar ${color.value}`}
                        onClick={() => setSidebarColor(color.value)}
                        className={cn(
                          'h-8 w-8 p-0 transition-transform hover:scale-110',
                          color.class,
                          sidebarColor === color.value ? 'ring-2 ring-primary ring-offset-2' : 'border-border',
                        )}
                      >
                        {sidebarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                      </Button>
                    ))}
                  </div>
                  <h6 className="mb-2 text-sm font-medium">Gradient Colors</h6>
                  <div className="flex flex-wrap gap-2">
                    {GRADIENT_SIDEBAR_COLORS.map((color) => (
                      <Button
                        key={color.value}
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Sidebar ${color.value}`}
                        onClick={() => setSidebarColor(color.value)}
                        className={cn(
                          'h-8 w-8 p-0 transition-transform hover:scale-110',
                          color.class,
                          sidebarColor === color.value ? 'ring-2 ring-primary ring-offset-2' : '',
                        )}
                      >
                        {sidebarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                      </Button>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="topbar" className="mb-4 overflow-hidden rounded-lg border border-border border-b-0 bg-card">
                <AccordionTrigger className="bg-muted/30 px-4 py-3 font-semibold hover:no-underline">
                  Top Bar Color
                </AccordionTrigger>
                <AccordionContent className="border-t border-border p-4 pt-2">
                  <h6 className="mb-2 text-sm font-medium">Solid Colors</h6>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {SOLID_TOPBAR_COLORS.map((color) => (
                      <Button
                        key={color.value}
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label={`Topbar ${color.value}`}
                        onClick={() => setTopbarColor(color.value)}
                        className={cn(
                          'h-8 w-8 p-0 transition-transform hover:scale-110',
                          color.class,
                          topbarColor === color.value ? 'ring-2 ring-primary ring-offset-2' : 'border-border',
                        )}
                      >
                        {topbarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                      </Button>
                    ))}
                  </div>
                  <h6 className="mb-2 text-sm font-medium">Gradient Colors</h6>
                  <div className="flex flex-wrap gap-2">
                    {GRADIENT_TOPBAR_COLORS.map((color) => (
                      <Button
                        key={color.value}
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Topbar ${color.value}`}
                        onClick={() => setTopbarColor(color.value)}
                        className={cn(
                          'h-8 w-8 p-0 transition-transform hover:scale-110',
                          color.class,
                          topbarColor === color.value ? 'ring-2 ring-primary ring-offset-2' : '',
                        )}
                      >
                        {topbarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                      </Button>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="theme" className="mb-4 overflow-hidden rounded-lg border border-border border-b-0 bg-card">
                <AccordionTrigger className="bg-muted/30 px-4 py-3 font-semibold hover:no-underline">
                  Theme Colors
                </AccordionTrigger>
                <AccordionContent className="border-t border-border p-4 pt-2">
                  <div className="flex flex-wrap gap-2">
                    {THEME_COLORS.map((color) => (
                      <Button
                        key={color.value}
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Theme ${color.value}`}
                        onClick={() => setThemeColor(color.value)}
                        className={cn(
                          'h-10 w-10 p-0 transition-transform hover:scale-110',
                          color.class,
                          themeColor === color.value ? 'ring-2 ring-primary ring-offset-2' : '',
                        )}
                      >
                        {themeColor === color.value && <Check className="h-5 w-5 text-white drop-shadow-md" />}
                      </Button>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <SheetFooter className="border-t border-border bg-card p-4">
            <Button type="button" onClick={resetTheme} variant="outline" className="w-full gap-2">
              <RefreshCw className="h-4 w-4" /> Reset
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
