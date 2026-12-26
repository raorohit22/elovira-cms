import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AnimatedIcon,
  ELOVIRA_ANIMATED_ICON_REGISTRY,
  ELOVIRA_ICON_CATALOG,
  hasAnimatedIcon,
  ICON_SIZE_PRESETS,
  resolveAnimatedIcon,
  resolveIconPixelSize,
  type EloviraIconKey,
} from "../components/icons";

const currentDir = dirname(fileURLToPath(import.meta.url));
const iconsCssPath = resolve(currentDir, "../components/icons/icons.css");

const BATCH1_KEYS: readonly EloviraIconKey[] = [
  "patients",
  "doctors",
  "appointments",
  "encounters",
  "prescriptions",
  "medical_records",
  "masters",
];

describe("@elovira/ui proprietary animated icons", () => {
  it("registers all 7 Batch 1 icons in the registry and metadata catalog", () => {
    expect(Object.keys(ELOVIRA_ANIMATED_ICON_REGISTRY)).toEqual([...BATCH1_KEYS]);
    expect(ELOVIRA_ICON_CATALOG.map((c) => c.key)).toEqual([...BATCH1_KEYS]);

    for (const key of BATCH1_KEYS) {
      expect(hasAnimatedIcon(key)).toBe(true);
      expect(resolveAnimatedIcon(key)).toBe(ELOVIRA_ANIMATED_ICON_REGISTRY[key]);
    }
    expect(hasAnimatedIcon("non_existent_key")).toBe(false);
    expect(resolveAnimatedIcon("non_existent_key")).toBeUndefined();
  });

  it("resolves sidebar (24px), shortcut (36px), module (48px) and explicit sizes", () => {
    expect(resolveIconPixelSize()).toBe(ICON_SIZE_PRESETS.sidebar);
    expect(resolveIconPixelSize(undefined, "sidebar")).toBe(24);
    expect(resolveIconPixelSize(undefined, "shortcut")).toBe(36);
    expect(resolveIconPixelSize(undefined, "module")).toBe(48);
    expect(resolveIconPixelSize(40, "sidebar")).toBe(40);
  });

  it("renders calm resting SVG markup by default and respects active/reduced-motion/a11y", () => {
    for (const key of BATCH1_KEYS) {
      const html = renderToStaticMarkup(<AnimatedIcon name={key} sizeVariant="module" />);
      expect(html).toContain('viewBox="0 0 32 32"');
      expect(html).toContain('width="48"');
      expect(html).toContain('height="48"');
      expect(html).toContain(`data-icon-key="${key}"`);
      expect(html).toContain('data-animation="hover"');
      expect(html).toContain('data-active="false"');
      expect(html).toContain('data-animating="false"');
      expect(html).toContain('aria-hidden="true"');
    }

    const activeTitledHtml = renderToStaticMarkup(
      <AnimatedIcon
        name="encounters"
        size={36}
        active
        isAnimating
        title="Clinical Encounters"
      />,
    );
    expect(activeTitledHtml).toContain('data-active="true"');
    expect(activeTitledHtml).toContain('data-animating="true"');
    expect(activeTitledHtml).toContain('role="img"');
    expect(activeTitledHtml).toContain("<title>Clinical Encounters</title>");

    const reducedHtml = renderToStaticMarkup(
      <AnimatedIcon name="patients" isAnimating reducedMotion />,
    );
    expect(reducedHtml).toContain('data-animation="none"');
    expect(reducedHtml).toContain('data-reduced-motion="true"');
    expect(reducedHtml).toContain('data-animating="false"');
  });

  it("produces unique <defs> gradient IDs per instance to avoid SVG collisions", () => {
    const dualHtml = renderToStaticMarkup(
      <div>
        <AnimatedIcon name="patients" />
        <AnimatedIcon name="patients" />
      </div>,
    );
    const ids = [...dualHtml.matchAll(/<linearGradient id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBe(8);
    expect(new Set(ids).size).toBe(8);
  });

  it("defines isolated Light/Dark CSS tokens, high-contrast on-accent symbols, and reduced-motion rules", () => {
    const css = readFileSync(iconsCssPath, "utf8");
    expect(css).toContain("--elv-icon-blue-start: #3b82f6;");
    expect(css).toContain("--elv-icon-indigo-end: #4f46e5;");
    expect(css).toContain('[data-theme="light"]');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--elv-icon-on-accent: #ffffff;");
    expect(css).toContain("--elv-icon-stroke-blue: #60a5fa;");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain('data-reduced-motion="true"');

    // Guard against using card-paper dark inversion tokens inside saturated gradient badges/plates
    for (const key of ["patients", "doctors", "appointments", "medical_records", "masters"] as const) {
      const svgHtml = renderToStaticMarkup(<AnimatedIcon name={key} />);
      expect(svgHtml).toContain("var(--elv-icon-on-accent");
    }
  });
});
