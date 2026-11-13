/**
 * Theme & Layout Customization Drawer Panel
 *
 * Slide-out customization drawer allowing live configuration of:
 * - Structural layout styles (Default, Mini, Full Width).
 * - Light and Dark theme modes.
 * - Solid and linear gradient sidebar background palettes.
 * - Solid and linear gradient top navigation bar palettes.
 * - Primary brand accent colors.
 * - One-click theme reset restoring default hospital styling tokens.
 *
 * @module components/layout/ThemeCustomizer
 */

import { useLayoutStore } from '@/store/layout';
import { cn } from '@/lib/utils';
import { X, Settings, Check, Sun, Moon, RefreshCw } from 'lucide-react';
import defaultLayoutImg from '@/assets/img/theme/default.svg';
import miniLayoutImg from '@/assets/img/theme/mini.svg';
import fullwidthLayoutImg from '@/assets/img/theme/full-width.svg';
import horizontalLayoutImg from '@/assets/img/theme/horizontal.svg';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

const SOLID_SIDEBAR_COLORS = [
  { value: 'light', class: 'bg-white' },
  { value: 'sidebar2', class: 'bg-[#F5F6F8]' },
  { value: 'sidebar3', class: 'bg-[#0A1B39]' },
  { value: 'sidebar4', class: 'bg-[#2E37A4]' },
  { value: 'sidebar5', class: 'bg-[#00D3C7]' },
  { value: 'sidebar6', class: 'bg-[#2F80ED]' },
  { value: 'sidebar7', class: 'bg-[#6610f2]' },
];

const GRADIENT_SIDEBAR_COLORS = [
  { value: 'gradientsidebar1', class: 'bg-gradient-to-b from-[#6610f2] to-[#2E37A4]' },
  { value: 'gradientsidebar2', class: 'bg-gradient-to-b from-[#2E37A4] to-[#6610f2]' },
  { value: 'gradientsidebar3', class: 'bg-gradient-to-b from-[#00D3C7] to-[#2E37A4]' },
  { value: 'gradientsidebar4', class: 'bg-gradient-to-b from-[#0A1B39] to-[#334564]' },
  { value: 'gradientsidebar5', class: 'bg-gradient-to-b from-[#6f42c1] to-[#2E37A4]' },
  { value: 'gradientsidebar6', class: 'bg-gradient-to-b from-[#fd7e14] to-[#2E37A4]' },
  { value: 'gradientsidebar7', class: 'bg-gradient-to-b from-[#2F80ED] to-[#00D3C7]' },
];

const SOLID_TOPBAR_COLORS = [
  { value: 'white', class: 'bg-white' },
  { value: 'topbar1', class: 'bg-[#F5F6F8]' },
  { value: 'topbar2', class: 'bg-[#0A1B39]' },
  { value: 'topbar3', class: 'bg-[#2E37A4]' },
  { value: 'topbar4', class: 'bg-[#00D3C7]' },
  { value: 'topbar5', class: 'bg-[#2F80ED]' },
  { value: 'topbar6', class: 'bg-[#6610f2]' },
];

const GRADIENT_TOPBAR_COLORS = [
  { value: 'gradienttopbar1', class: 'bg-gradient-to-r from-[#6610f2] to-[#2E37A4]' },
  { value: 'gradienttopbar2', class: 'bg-gradient-to-r from-[#2E37A4] to-[#6610f2]' },
  { value: 'gradienttopbar3', class: 'bg-gradient-to-r from-[#00D3C7] to-[#2E37A4]' },
  { value: 'gradienttopbar4', class: 'bg-gradient-to-r from-[#0A1B39] to-[#334564]' },
  { value: 'gradienttopbar5', class: 'bg-gradient-to-r from-[#6f42c1] to-[#2E37A4]' },
  { value: 'gradienttopbar6', class: 'bg-gradient-to-r from-[#fd7e14] to-[#2E37A4]' },
  { value: 'gradienttopbar7', class: 'bg-gradient-to-r from-[#2F80ED] to-[#00D3C7]' },
];

const THEME_COLORS = [
  { value: 'primary', class: 'bg-[#2E37A4]' },
  { value: 'secondary', class: 'bg-[#00D3C7]' },
  { value: 'orange', class: 'bg-[#fd7e14]' },
  { value: 'teal', class: 'bg-[#20c997]' },
  { value: 'purple', class: 'bg-[#6f42c1]' },
  { value: 'indigo', class: 'bg-[#6610f2]' },
  { value: 'info', class: 'bg-[#2F80ED]' },
];

export function ThemeCustomizer() {
  const { 
    themeMode, layoutMode, sidebarColor, topbarColor, themeColor,
    customizerOpen, toggleCustomizer,
    setThemeMode, setLayoutMode, setSidebarColor, setTopbarColor, setThemeColor, resetTheme
  } = useLayoutStore();

  return (
    <>
      {/* Floating Settings Button */}
      <div className="fixed right-0 top-[50%] z-40 -translate-y-1/2 max-lg:hidden">
        <Button
          onClick={toggleCustomizer}
          size="icon"
          className="rounded-l-md rounded-r-none shadow-lg transition-transform hover:scale-105 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Settings className="h-5 w-5 animate-spin-slow" />
        </Button>
      </div>

      {/* Backdrop */}
      {customizerOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 transition-opacity"
          onClick={toggleCustomizer}
        />
      )}

      {/* Offcanvas Customizer */}
      <div 
        className={cn(
          "fixed bottom-0 right-0 top-0 z-50 flex w-[350px] flex-col bg-background shadow-2xl transition-transform duration-300 ease-in-out",
          customizerOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
          <h5 className="mb-0 font-semibold">Theme Customizer</h5>
          <Button 
            onClick={toggleCustomizer}
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-white hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          <Accordion type="multiple" defaultValue={['color-mode', 'layout', 'sidebar', 'topbar', 'theme']} className="w-full">
            
            {/* Color Mode */}
            <AccordionItem value="color-mode" className="border-b-0 mb-4 rounded-lg border border-border bg-card overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline font-semibold bg-muted/30">
                Color Mode
              </AccordionTrigger>
              <AccordionContent className="p-4 pt-2 border-t border-border">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => setThemeMode('light')}
                    variant="outline"
                    className={cn(
                      "flex items-center justify-center gap-2 transition-colors h-10",
                      themeMode === 'light' ? "border-primary bg-primary/5 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <Sun className="h-4 w-4" /> Light
                  </Button>
                  <Button
                    onClick={() => setThemeMode('dark')}
                    variant="outline"
                    className={cn(
                      "flex items-center justify-center gap-2 transition-colors h-10",
                      themeMode === 'dark' ? "border-primary bg-primary/5 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <Moon className="h-4 w-4" /> Dark
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Layouts */}
            <AccordionItem value="layout" className="border-b-0 mb-4 rounded-lg border border-border bg-card overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline font-semibold bg-muted/30">
                Select Layouts
              </AccordionTrigger>
              <AccordionContent className="p-4 pt-2 border-t border-border">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'default', label: 'Default', img: defaultLayoutImg },
                    { value: 'mini', label: 'Mini', img: miniLayoutImg },
                    { value: 'hidden', label: 'Hidden', img: fullwidthLayoutImg },
                    { value: 'full-width', label: 'Full Width', img: fullwidthLayoutImg },
                    { value: 'horizontal', label: 'Horizontal', img: horizontalLayoutImg },
                  ].map((layout) => (
                    <button
                      key={layout.value}
                      onClick={() => setLayoutMode(layout.value as any)}
                      className="group flex flex-col items-center gap-2"
                    >
                      <div className={cn(
                        "relative flex w-full justify-center overflow-hidden rounded-md border-2 p-1 transition-all",
                        layoutMode === layout.value ? "border-primary" : "border-border group-hover:border-primary/50"
                      )}>
                        <img src={layout.img} alt={layout.label} className="w-full" />
                        {layoutMode === layout.value && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium">{layout.label}</span>
                    </button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Sidebar Color */}
            <AccordionItem value="sidebar" className="border-b-0 mb-4 rounded-lg border border-border bg-card overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline font-semibold bg-muted/30">
                Sidebar Color
              </AccordionTrigger>
              <AccordionContent className="p-4 pt-2 border-t border-border">
                <h6 className="mb-2 text-sm font-medium">Solid Colors</h6>
                <div className="mb-4 flex flex-wrap gap-2">
                  {SOLID_SIDEBAR_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSidebarColor(color.value as any)}
                      className={cn(
                        "relative flex h-8 w-8 items-center justify-center rounded-md border shadow-sm transition-all hover:scale-110",
                        color.class,
                        sidebarColor === color.value ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "border-border"
                      )}
                    >
                      {sidebarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>

                <h6 className="mb-2 text-sm font-medium">Gradient Colors</h6>
                <div className="flex flex-wrap gap-2">
                  {GRADIENT_SIDEBAR_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSidebarColor(color.value as any)}
                      className={cn(
                        "relative flex h-8 w-8 items-center justify-center rounded-md border-0 shadow-sm transition-all hover:scale-110",
                        color.class,
                        sidebarColor === color.value ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                      )}
                    >
                      {sidebarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Topbar Color */}
            <AccordionItem value="topbar" className="border-b-0 mb-4 rounded-lg border border-border bg-card overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline font-semibold bg-muted/30">
                Top Bar Color
              </AccordionTrigger>
              <AccordionContent className="p-4 pt-2 border-t border-border">
                <h6 className="mb-2 text-sm font-medium">Solid Colors</h6>
                <div className="mb-4 flex flex-wrap gap-2">
                  {SOLID_TOPBAR_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setTopbarColor(color.value as any)}
                      className={cn(
                        "relative flex h-8 w-8 items-center justify-center rounded-md border shadow-sm transition-all hover:scale-110",
                        color.class,
                        topbarColor === color.value ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "border-border"
                      )}
                    >
                      {topbarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>

                <h6 className="mb-2 text-sm font-medium">Gradient Colors</h6>
                <div className="flex flex-wrap gap-2">
                  {GRADIENT_TOPBAR_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setTopbarColor(color.value as any)}
                      className={cn(
                        "relative flex h-8 w-8 items-center justify-center rounded-md border-0 shadow-sm transition-all hover:scale-110",
                        color.class,
                        topbarColor === color.value ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                      )}
                    >
                      {topbarColor === color.value && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Theme Colors */}
            <AccordionItem value="theme" className="border-b-0 mb-4 rounded-lg border border-border bg-card overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline font-semibold bg-muted/30">
                Theme Colors
              </AccordionTrigger>
              <AccordionContent className="p-4 pt-2 border-t border-border">
                <div className="flex flex-wrap gap-2">
                  {THEME_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setThemeColor(color.value as any)}
                      className={cn(
                        "relative flex h-10 w-10 items-center justify-center rounded-md border-0 shadow-sm transition-all hover:scale-110",
                        color.class,
                        themeColor === color.value ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                      )}
                    >
                      {themeColor === color.value && <Check className="h-5 w-5 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

          </Accordion>
        </div>

        {/* Footer */}
        <div className="flex items-center border-t border-border bg-card p-4">
          <Button
            onClick={resetTheme}
            variant="outline"
            className="flex-1 w-full flex items-center justify-center gap-2"
          >
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </div>
      </div>
    </>
  );
}
