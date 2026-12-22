"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { docsNav, legacyDocsIds, type DocsPageId } from "@/lib/data/docs";

// The docs show one page at a time and the address bar holds where you are:
//   #models         opens a page
//   #live-call      opens the page that section is on and scrolls to it
//   #build          any other id is an anchor inside the guide (a slash command, say)

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView();
  else window.scrollTo(0, 0);
}

/** Move to a docs page or section without reloading */
export function goToDocs(id: string) {
  // Same hash again fires no event, so scroll by hand (clicking the section you are already on)
  if (getHash() === id) {
    scrollToId(id);
    return;
  }
  window.history.pushState(null, "", `#${id}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function resolve(hash: string): { page: DocsPageId; isPage: boolean } {
  const id = legacyDocsIds[hash] ?? hash;
  const byPage = docsNav.find((p) => p.id === id);
  if (byPage) return { page: byPage.id, isPage: true };
  const bySection = docsNav.find((p) => p.sections.some((s) => s.id === id));
  if (bySection) return { page: bySection.id, isPage: false };
  // Unknown ids are anchors inside the guide, the page with the most of them
  return { page: "guide", isPage: false };
}

export function useDocsPage(): { page: DocsPageId; hash: string; active: string } {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const { page, isPage } = resolve(hash);
  const ids = docsNav.find((p) => p.id === page)!.sections.map((s) => s.id);

  // Section being read, found from the scroll position
  const [spy, setSpy] = useState<{ page: DocsPageId; id: string }>({ page, id: ids[0] });
  // A section you click is highlighted straight away and stays so until you scroll yourself.
  // (A short last section may never reach the top of the screen, so scroll alone can't pick it.)
  const [released, setReleased] = useState("");
  const linked = !isPage && ids.includes(hash) && released !== hash ? hash : null;
  const active = linked ?? (spy.page === page ? spy.id : ids[0]);

  useEffect(() => {
    if (isPage || !hash) window.scrollTo(0, 0);
    else scrollToId(legacyDocsIds[hash] ?? hash);
  }, [hash, isPage]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        // 140px: just under the sticky header, where a linked section lands
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setSpy({ page, id: atBottom ? ids[ids.length - 1] : current });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Only the reader's own scrolling lets go of a clicked section, not the jump the click causes
    const release = () => setReleased(getHash());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
      if (frame) cancelAnimationFrame(frame);
    };
    // ids is derived from page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return { page, hash, active };
}
