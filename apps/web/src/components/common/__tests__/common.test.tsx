import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import { StatusBadge } from "@elovira/ui";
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
});
