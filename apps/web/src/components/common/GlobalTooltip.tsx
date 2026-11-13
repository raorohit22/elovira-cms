/**
 * Global Attribute-Driven Tooltip Provider Component
 *
 * Universal tooltip listener mounted once at application root (`src/main.tsx`):
 * - Passively listens for mouseover events on elements matching `[data-title]`.
 * - Dynamically extracts target bounding rectangle and placement options (`data-side`, `data-align`).
 * - Mounts accessible Radix UI Tooltip overlay with zero per-button wrapper overhead.
 * - Safely dismisses on pointer click, element detachment, scroll, or cursor leave.
 *
 * @module components/common/GlobalTooltip
 */

import { useEffect, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

/**
 * GlobalTooltip Component
 *
 * Listens for elements with `[data-title]` attribute and provides a unified,
 * accessible tooltip. Cleans up gracefully on click, unmount, scroll, or cursor leave.
 */
export function GlobalTooltip() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [content, setContent] = useState("");
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [side, setSide] = useState<"top" | "bottom" | "left" | "right">("top");
  const [align, setAlign] = useState<"start" | "center" | "end">("center");

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const handleMouseOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest("[data-title]") as HTMLElement;
      if (el) {
        clearTimeout(timeout);
        setTarget(el);
        setContent(el.getAttribute("data-title") || "");

        const r = el.getBoundingClientRect();
        const requestedSide = el.getAttribute("data-side") as
          | "top"
          | "bottom"
          | "left"
          | "right"
          | null;

        setSide(requestedSide || "top");
        setAlign(
          (el.getAttribute("data-align") as "start" | "center" | "end") ||
            "center",
        );
        setRect(r);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget as Node | null;
      // If moving out to an element not inside the active target, dismiss
      if (target && (!related || !target.contains(related))) {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          setTarget(null);
        }, 30);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      // If target got detached from DOM or cursor left target, clear it immediately
      if (target) {
        if (!target.isConnected || !target.contains(e.target as Node)) {
          clearTimeout(timeout);
          setTarget(null);
        }
      }
    };

    /** Clicking an element immediately dismisses its tooltip */
    const handleClick = () => {
      clearTimeout(timeout);
      setTarget(null);
    };

    const handleScroll = () => {
      if (target) {
        if (!target.isConnected) {
          setTarget(null);
        } else {
          setRect(target.getBoundingClientRect());
        }
      }
    };

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("pointerdown", handleClick, true);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("pointerdown", handleClick, true);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
      clearTimeout(timeout);
    };
  }, [target]);

  // If target element is null or has been detached from the DOM, do not render
  if (!target || !target.isConnected || !rect) return null;

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip open={true}>
        <TooltipTrigger asChild>
          <div
            style={{
              position: "fixed",
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              pointerEvents: "none",
              zIndex: -1,
            }}
          />
        </TooltipTrigger>
        <TooltipContent side={side} align={align}>
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
