"use client";

import { useEffect, useRef } from "react";
import { useSidebar } from "@/components/ui/sidebar";

import {
  SIDEBAR_MIN_PX,
  SIDEBAR_MAX_PX,
  SIDEBAR_DEFAULT_PX,
  SIDEBAR_WIDTH_KEY,
} from "@/lib/constants";

const wrapper = () => document.querySelector<HTMLElement>('[data-slot="sidebar-wrapper"]');

function applyWidth(px: number) {
  const width = Math.min(Math.max(px, SIDEBAR_MIN_PX), SIDEBAR_MAX_PX);
  wrapper()?.style.setProperty("--sidebar-width", `${width}px`);
  return width;
}

export function SidebarResizer() {
  const { open, isMobile } = useSidebar();
  const dragging = useRef(false);
  const lastWidth = useRef(SIDEBAR_DEFAULT_PX);
  const pendingX = useRef<number | null>(null);
  const frame = useRef<number | null>(null);

  // Restore the width from the last visit
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
      if (saved) lastWidth.current = applyWidth(saved);
    } catch {
      // storage blocked: keep the default
    }
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);

  // Drawer on mobile, icon rail when collapsed: nothing to resize
  if (isMobile || !open) return null;

  // Runs at most once per frame, no matter how many pointer events came in
  const flush = () => {
    frame.current = null;
    if (pendingX.current === null || !dragging.current) return;
    lastWidth.current = applyWidth(pendingX.current); // clamped to SIDEBAR_MIN_PX..SIDEBAR_MAX_PX, never collapses
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    wrapper()?.setAttribute("data-resizing", ""); // turns the width animation off while dragging
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    pendingX.current = e.clientX; // the sidebar starts at the left edge of the window
    if (frame.current === null) frame.current = requestAnimationFrame(flush);
  };

  const onPointerUp = () => {
    dragging.current = false;
    pendingX.current = null;
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    wrapper()?.removeAttribute("data-resizing");
    try {
      localStorage.setItem(SIDEBAR_WIDTH_KEY, String(lastWidth.current));
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={() => {
        lastWidth.current = applyWidth(SIDEBAR_DEFAULT_PX);
      }}
      className="group/handle absolute inset-y-0 right-0 z-20 hidden w-3 cursor-col-resize touch-none md:block"
    >
      {/* thin line that lights up on hover and while dragging */}
      <span className="bg-primary/0 group-hover/handle:bg-primary/40 group-active/handle:bg-primary/60 absolute inset-y-0 right-0 w-0.5 transition-colors" />
    </div>
  );
}
