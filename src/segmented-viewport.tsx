"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

function SegmentedViewport({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const track = frame.current!.querySelector<HTMLElement>(
      '[data-slot="segmented-control"]',
    )!;
    const edges = () => {
      const remaining = track.scrollWidth - track.clientWidth;
      const offset =
        getComputedStyle(track).direction === "rtl"
          ? remaining + track.scrollLeft
          : track.scrollLeft;
      track.toggleAttribute("data-fade-start", offset > 1);
      track.toggleAttribute("data-fade-end", remaining - offset > 1);
    };
    const reveal = (initial = false) => {
      const selected = track.querySelector<HTMLElement>(
        '[aria-checked="true"]',
      );
      if (!selected || track.scrollWidth <= track.clientWidth) return;
      const box = selected.getBoundingClientRect();
      const viewport = track.getBoundingClientRect();
      const delta =
        box.left < viewport.left + 20
          ? box.left - viewport.left - 20
          : box.right > viewport.right - 20
            ? box.right - viewport.right + 20
            : 0;
      if (delta)
        track.scrollBy({
          left: delta,
          behavior:
            initial || matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
        });
    };
    edges();
    reveal(true);
    const resize = new ResizeObserver(edges);
    resize.observe(track);
    track
      .querySelectorAll('[data-slot="segmented-control-item"]')
      .forEach((item) => resize.observe(item));
    const selection = new MutationObserver(() => reveal());
    selection.observe(track, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-checked"],
    });
    track.addEventListener("scroll", edges, { passive: true });
    return () => {
      resize.disconnect();
      selection.disconnect();
      track.removeEventListener("scroll", edges);
    };
  }, []);

  return (
    <div ref={frame} data-slot="segmented-frame">
      {children}
    </div>
  );
}

export { SegmentedViewport };
