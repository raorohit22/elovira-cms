import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { withSearch } from "../navigation";
import { isStaleChunkError } from "../chunk-recovery";
import { LEGACY_REDIRECTS } from "../redirects";

describe("@elovira/web React Router v8 integration", () => {
  it("builds URLs with sanitized query search parameters", () => {
    expect(withSearch("/clinic/doctors")).toBe("/clinic/doctors");
    expect(
      withSearch("/clinic/doctors/doctor-details", {
        id: "doc 123",
        empty: "",
        skipped: undefined,
      })
    ).toBe("/clinic/doctors/doctor-details?id=doc+123");
  });

  it("maintains unique legacy alias redirect definitions", () => {
    const sources = LEGACY_REDIRECTS.map((r) => r.from);
    expect(sources.length).toBeGreaterThanOrEqual(24);
    expect(new Set(sources).size).toBe(sources.length);
    for (const item of LEGACY_REDIRECTS) {
      expect(item.from.startsWith("/")).toBe(true);
      expect(item.to.startsWith("/")).toBe(true);
    }
  });

  it("matches routes and executes memory navigation cleanly with React Router", () => {
    const memoryRouter = createMemoryRouter(
      [
        {
          path: "/",
          Component: () => <div>Shell Root</div>,
        },
        {
          path: "clinic/doctors",
          Component: () => <div>Doctors Directory</div>,
        },
        {
          path: "*",
          Component: () => <div>404 Not Found</div>,
        },
      ],
      { initialEntries: ["/clinic/doctors?view=list"] }
    );

    const html = renderToStaticMarkup(<RouterProvider router={memoryRouter} />);
    expect(html).toContain("Doctors Directory");
  });

  it("detects stale Vite deployment chunk errors reliably for one-shot recovery", () => {
    expect(
      isStaleChunkError(
        new TypeError("Failed to fetch dynamically imported module: http://localhost:8080/assets/security-settings-DpZL0Oul.js"),
      ),
    ).toBe(true);
    expect(isStaleChunkError(new Error("Importing a module script failed."))).toBe(true);
    expect(isStaleChunkError(new Error("Network validation failed"))).toBe(false);
  });
});
