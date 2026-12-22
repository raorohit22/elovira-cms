import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  cn,
  formatTimestamp,
  resolveStatusTone,
  semanticStatusClasses,
  spacing,
  statusTone,
  StatusBadge,
  Toaster,
} from "../index";

const currentDir = dirname(fileURLToPath(import.meta.url));
const tokensRoot = resolve(currentDir, "../../../design-tokens/src");

describe("@elovira/design-tokens & @elovira/ui helpers", () => {
  it("resolves conflicting Tailwind classes cleanly via twMerge cn()", () => {
    const toggle = (active: boolean) => (active ? "hidden" : false);
    const merged = cn("px-6 py-4 bg-card text-sm", toggle(false), "px-2 bg-muted");
    expect(merged).toContain("px-2");
    expect(merged).not.toContain("px-6");
    expect(merged).toContain("bg-muted");
    expect(merged).not.toContain("bg-card");
  });

  it("formats UTC timestamps consistently and handles invalid dates", () => {
    expect(formatTimestamp("2026-06-15T10:30:45.000Z")).toBe("2026-06-15 10:30:45");
    expect(formatTimestamp("invalid-date")).toBe("");
  });

  it("maps operational and clinical status strings onto semantic design tones", () => {
    expect(resolveStatusTone("Completed")).toBe("success");
    expect(resolveStatusTone("Checked Out")).toBe("success");
    expect(resolveStatusTone("Checked in")).toBe("warning");
    expect(resolveStatusTone("Partially Paid")).toBe("warning");
    expect(resolveStatusTone("Cancelled")).toBe("danger");
    expect(resolveStatusTone("Pending")).toBe("info");
    expect(resolveStatusTone("Schedule")).toBe("info");
    expect(resolveStatusTone("Unknown Custom State")).toBe("neutral");
    expect(Object.keys(semanticStatusClasses)).toEqual(Object.keys(statusTone));
    expect(spacing.md).toBe(12);
  });

  it("renders StatusBadge using semantic tokens and optional dot", () => {
    const paidHtml = renderToStaticMarkup(<StatusBadge status="Paid" />);
    expect(paidHtml).toContain('data-slot="status-badge"');
    expect(paidHtml).toContain('data-tone="success"');
    expect(paidHtml).toContain("bg-success-subtle");
    expect(paidHtml).toContain("aria-hidden=\"true\"");
    expect(paidHtml).toContain("Paid");

    const dotlessHtml = renderToStaticMarkup(
      <StatusBadge status="Cancelled" showDot={false} />
    );
    expect(dotlessHtml).toContain('data-tone="danger"');
    expect(dotlessHtml).not.toContain("aria-hidden=\"true\"");

    const machineHtml = renderToStaticMarkup(
      <StatusBadge status="PENDING_REVIEW" tone="warning" />
    );
    expect(machineHtml).toContain("Pending Review");
    expect(machineHtml).not.toContain("PENDING_REVIEW");
  });

  it("exports centralized light, dark, and semantic subtle CSS variables", () => {
    const colorsCss = readFileSync(resolve(tokensRoot, "colors.css"), "utf8");
    const typographyCss = readFileSync(resolve(tokensRoot, "typography.css"), "utf8");
    const lightCss = readFileSync(resolve(tokensRoot, "themes/light.css"), "utf8");
    const darkCss = readFileSync(resolve(tokensRoot, "themes/dark.css"), "utf8");

    expect(colorsCss).toContain("--color-primary-base: #2563eb;");
    expect(colorsCss).toContain("--color-indigo-base: #4f46e5;");
    expect(colorsCss).toContain("--color-success-subtle:");
    expect(typographyCss).toContain("Plus Jakarta Sans");
    expect(lightCss).toContain("--color-background: #ffffff;");
    expect(darkCss).toContain("@custom-variant dark");
    expect(darkCss).toContain("--color-background: #03041a;");
    expect(darkCss).toContain('[data-color="secondary"]');
  });

  it("provides SSR-safe Toaster without external next-themes runtime errors", () => {
    const html = renderToStaticMarkup(<Toaster />);
    expect(html).toBeDefined();
  });
});
