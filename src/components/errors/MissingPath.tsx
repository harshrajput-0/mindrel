"use client";

import { usePathname } from "next/navigation";

// Shows the address that wasn't found, so people can spot a typo.
export function MissingPath() {
  const pathname = usePathname();

  if (!pathname) return null;

  return (
    <span className="bg-panel border-border text-sub mt-5 inline-block max-w-full rounded-lg border px-2.5 py-1.5 font-mono text-[13px] [overflow-wrap:anywhere]">
      {pathname}
    </span>
  );
}
