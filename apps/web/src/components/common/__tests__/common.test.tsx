import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AvatarGroup,
  type AvatarItem,
} from "../AvatarGroup";
import { DeleteConfirmModal } from "../DeleteConfirmModal";
import { MetricProgressCard } from "../MetricProgressCard";
import { StatusBadge } from "../StatusBadge";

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

  it("renders MetricProgressCard with clamped bar width and semantic trend tone", () => {
    const html = renderToStaticMarkup(
      <MetricProgressCard
        title="Total Revenue"
        value="$12,450"
        progress={140}
        trendText="+12.5%"
        trendType="positive"
      />
    );
    expect(html).toContain("Total Revenue");
    expect(html).toContain("$12,450");
    expect(html).toContain("width:100%");
    expect(html).toContain("text-success");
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
