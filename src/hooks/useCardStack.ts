"use client";

import { useEffect, useRef } from "react";

// The stacking effect: cards stick near the top one after another, and each card shrinks a
// little and fades as the next one slides over it. The amount is written to a CSS variable
// (--stack, 0 to 1) on the card, so React does not redraw on every scroll event.
export function useCardStack(count: number, enabled = true) {
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const cards = refs.current.slice(0, count);
      cards.forEach((card, i) => {
        if (!card) return;
        const next = cards[i + 1];
        if (!next || !wide.matches) {
          card.style.setProperty("--stack", "0");
          return;
        }
        // 0 while the next card is still far below, 1 once it has fully covered this one
        const stuckTop = parseFloat(getComputedStyle(next).top) || 0;
        const distance = next.getBoundingClientRect().top - stuckTop;
        const range = card.offsetHeight * 0.9;
        const progress = Math.min(1, Math.max(0, 1 - distance / range));
        card.style.setProperty("--stack", progress.toFixed(3));
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [count, enabled]);

  return (index: number) => (el: HTMLElement | null) => {
    refs.current[index] = el;
  };
}
