import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { StatusBadge } from "@elovira/ui";

vi.mock("@/store/enterprise-context", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/store/enterprise-context")>();
  type StoreState = ReturnType<typeof actual.useEnterpriseContext.getState>;
  const storeProxy = function useEnterpriseContextProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useEnterpriseContext.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useEnterpriseContext);
  return { ...actual, useEnterpriseContext: storeProxy };
});

import { useEnterpriseContext } from "@/store/enterprise-context";
import { BrandLogo } from "../BrandLogo";
import {
  AvatarGroup,
  type AvatarItem,
} from "../AvatarGroup";
import { DeleteConfirmModal } from "../DeleteConfirmModal";
import { MetricProgressCard } from "../MetricProgressCard";
import { PageHeader } from "../PageHeader";

describe("@elovira/web common components", () => {
  it("renders AvatarGroup using shared Avatar primitives and overflow count", () => {
    const avatars: AvatarItem[] = [
      { name: "Dr. Alice Smith", avatar: "/invalid-a.jpg" },
      { name: "Bob Jones", avatar: "/invalid-b.jpg" },
      { name: "Carol Wu", avatar: "/invalid-c.jpg" },
    ];
    const html = renderToStaticMarkup(
      <AvatarGroup avatars={avatars} max={2} size="sm" />
    );
    expect(html).toContain('data-slot="avatar-group"');
    expect(html).toContain("AS");
    expect(html).toContain("BJ");
    expect(html).toContain("+1");
  });

  it("renders MetricProgressCard via Card + clamped Progress with semantic trend tone", () => {
    const html = renderToStaticMarkup(
      <MetricProgressCard
        title="Total Revenue"
        value="$12,450"
        progress={140}
        trendText="+12.5%"
        trendType="positive"
      />
    );
    expect(html).toContain('data-slot="card"');
    expect(html).toContain('data-slot="progress-indicator"');
    expect(html).toContain("translateX(-0%)");
    expect(html).toContain("Total Revenue");
    expect(html).toContain("$12,450");
    expect(html).toContain("text-success");
  });

  it("renders PageHeader breadcrumbs via shared Breadcrumb primitives", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PageHeader
          title="Invoices"
          breadcrumb={[{ title: "Dashboard", path: "/" }, { title: "Invoices" }]}
        />
      </MemoryRouter>
    );
    expect(html).toContain('aria-label="breadcrumb"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("Invoices");
  });

  it("renders unified StatusBadge via @elovira/ui", () => {
    const html = renderToStaticMarkup(<StatusBadge status="Completed" />);
    expect(html).toContain('data-slot="status-badge"');
    expect(html).toContain("Completed");
  });

  it("hides DeleteConfirmModal content when closed", () => {
    const html = renderToStaticMarkup(
      <DeleteConfirmModal isOpen={false} onClose={() => {}} onConfirm={() => {}} />
    );
    expect(html).not.toContain("Yes, Delete");
  });

  it("renders official Elovira BrandLogo variants and respects tenant white-label overrides", () => {
    const compactHtml = renderToStaticMarkup(<BrandLogo variant="compact" />);
    expect(compactHtml).toContain("elovira-logo-compact");
    expect(compactHtml).toContain("elovira-logo-compact-white");
    expect(compactHtml).toContain("h-11");
    expect(compactHtml).toContain('alt="Elovira Healthcare"');

    const primaryHtml = renderToStaticMarkup(<BrandLogo variant="primary" />);
    expect(primaryHtml).toContain("elovira-logo-primary");
    expect(primaryHtml).toContain("elovira-logo-primary-white");
    expect(primaryHtml).toContain("h-14 sm:h-16");

    const markHtml = renderToStaticMarkup(<BrandLogo variant="mark" />);
    expect(markHtml).toContain("elovira-icon-mark");
    expect(markHtml).toContain("h-10 w-10");

    const darkSurfaceHtml = renderToStaticMarkup(<BrandLogo variant="compact" surface="dark" />);
    expect(darkSurfaceHtml).toContain("elovira-logo-compact-white");
    expect(darkSurfaceHtml).not.toContain("dark:hidden");

    const prevBranding = useEnterpriseContext.getState().branding;
    useEnterpriseContext.setState({
      branding: {
        ...prevBranding,
        appTitle: "Apex Heart Clinic",
        logoUrl: "https://cdn.apex.test/logo.png",
        logoDarkUrl: "https://cdn.apex.test/logo-white.png",
      },
    });
    const customHtml = renderToStaticMarkup(<BrandLogo variant="primary" />);
    expect(customHtml).toContain("https://cdn.apex.test/logo.png");
    expect(customHtml).toContain("https://cdn.apex.test/logo-white.png");
    expect(customHtml).toContain('alt="Apex Heart Clinic"');
    useEnterpriseContext.setState({ branding: prevBranding });
  });
});
