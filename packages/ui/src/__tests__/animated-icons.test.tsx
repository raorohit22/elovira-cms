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
const keyframesCssPath = resolve(currentDir, "../components/icons/icons-keyframes.css");

const EXPECTED_ICON_KEYS: readonly EloviraIconKey[] = [
  // Batch 1 (7)
  "patients",
  "doctors",
  "appointments",
  "encounters",
  "prescriptions",
  "medical_records",
  "masters",
  // Batch 2 (13)
  "vitals",
  "telehealth",
  "health_checkup",
  "queue",
  "kiosk",
  "duty_roster",
  "services",
  "branches",
  "pharmacy",
  "inventory",
  "purchase",
  "lab",
  "radiology",
  // Batch 3 (17)
  "billing",
  "payments",
  "accounts",
  "expenses",
  "insurance_claims",
  "assets",
  "employees",
  "payroll",
  "users",
  "roles",
  "security",
  "setup",
  "appearance",
  "notifications",
  "reports",
  "support",
  "dashboard",
  // Masters Submenu Domain Icons (13)
  "globe",
  "regions",
  "cities",
  "specialties",
  "qualifications",
  "allergens",
  "procedures",
  "blood_groups",
  "uoms",
  "routes",
  "specimens",
  "taxes",
  "tags",
  // Module & Submenu Domain Icons (29)
  "inbox_requests",
  "reviews",
  "clinical_notes",
  "insights",
  "critical_alerts",
  "medical_camps",
  "templates",
  "paper_sizes",
  "printer",
  "pdf_doc",
  "spreadsheet",
  "history",
  "upload",
  "expiry_alerts",
  "transfers",
  "suppliers",
  "signature",
  "bank",
  "attendance",
  "leaves",
  "holidays",
  "working_hours",
  "simulator",
  "network",
  "messages",
  "delete_requests",
  "preferences",
  "languages",
  "backup",
];

describe("@elovira/ui proprietary animated icons (All 79 Icons)", () => {
  it("registers all 79 icons across Batches 1–3, Masters & Module Submenus in the registry and metadata catalog", () => {
    expect(EXPECTED_ICON_KEYS.length).toBe(79);
    expect(Object.keys(ELOVIRA_ANIMATED_ICON_REGISTRY)).toEqual([...EXPECTED_ICON_KEYS]);
    expect(ELOVIRA_ICON_CATALOG.map((c) => c.key)).toEqual([...EXPECTED_ICON_KEYS]);

    for (const key of EXPECTED_ICON_KEYS) {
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

  it("renders calm resting SVG markup by default across all 37 icons and respects a11y/motion flags", () => {
    for (const key of EXPECTED_ICON_KEYS) {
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

  it("produces unique <defs> gradient IDs per instance across side-by-side renders", () => {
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

  it("enforces Light/Dark CSS contrast tokens, keyframes, and reduced-motion rules", () => {
    const css = readFileSync(iconsCssPath, "utf8");
    const keyframes = readFileSync(keyframesCssPath, "utf8");

    expect(css).toContain("--elv-icon-blue-start: #3b82f6;");
    expect(css).toContain("--elv-icon-indigo-end: #4f46e5;");
    expect(css).toContain('[data-theme="light"]');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--elv-icon-on-accent: #ffffff;");
    expect(css).toContain("--elv-icon-stroke-blue: #60a5fa;");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain('data-reduced-motion="true"');
    expect(keyframes).toContain("@keyframes elv-heartbeat-double");
    expect(keyframes).toContain("@keyframes elv-scan-sweep");
    expect(keyframes).toContain("@keyframes elv-spin-cw");
    expect(keyframes).toContain("@keyframes elv-spin-ccw");

    // Guard foreground symbols over gradient badges/plates so dark mode stays bright #ffffff
    const onAccentIcons: readonly EloviraIconKey[] = [
      "patients",
      "doctors",
      "appointments",
      "medical_records",
      "masters",
      "vitals",
      "queue",
      "kiosk",
      "duty_roster",
      "services",
      "inventory",
      "purchase",
      "billing",
      "payments",
      "accounts",
      "expenses",
      "insurance_claims",
      "assets",
      "payroll",
      "users",
      "roles",
      "security",
      "setup",
      "notifications",
      "globe",
      "cities",
      "specialties",
      "allergens",
      "procedures",
      "blood_groups",
      "uoms",
      "specimens",
      "taxes",
      "inbox_requests",
      "reviews",
      "insights",
      "critical_alerts",
      "medical_camps",
      "templates",
      "pdf_doc",
      "spreadsheet",
      "upload",
      "expiry_alerts",
      "transfers",
      "suppliers",
      "signature",
      "bank",
      "attendance",
      "leaves",
      "simulator",
      "network",
      "messages",
      "delete_requests",
      "languages",
      "backup",
    ];
    for (const key of onAccentIcons) {
      const svgHtml = renderToStaticMarkup(<AnimatedIcon name={key} />);
      expect(svgHtml).toContain("var(--elv-icon-on-accent");
    }
  });
});
