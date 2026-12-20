"use client";

import { useState } from "react";
import { serverErrorCopy } from "@/lib/data";

// "Error ID: abc123" with a Copy button, so people can send it to us.
export function ErrorId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked. The ID is still on screen to copy by hand.
    }
  }

  return (
    <span className="bg-panel border-border text-sub mt-5 inline-flex max-w-full items-center gap-2.5 rounded-[10px] border py-1.5 pr-1.5 pl-3 font-mono text-[13px]">
      <span className="[overflow-wrap:anywhere]">
        {serverErrorCopy.idLabel}: {id}
      </span>
      <button
        type="button"
        onClick={copy}
        className="bg-background border-border text-foreground rounded-md border px-2.5 py-1 font-sans text-[12.5px] font-medium"
      >
        {copied ? serverErrorCopy.copiedLabel : serverErrorCopy.copyLabel}
      </button>
    </span>
  );
}
