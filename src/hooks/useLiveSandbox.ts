"use client";

import { useCallback, useEffect, useState } from "react";

// The "Go live" switch of the prompt box. It is the same server setting as
// Settings > General > Live sandbox (/api/settings/live-sandbox).
export function useLiveSandbox() {
  const [liveSandbox, setLiveSandbox] = useState(false);
  const [liveSandboxError, setLiveSandboxError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings/live-sandbox")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setLiveSandbox(data.liveSandbox === true);
      })
      .catch(() => {}); // keep the default if the server cannot be reached
    return () => {
      cancelled = true;
    };
  }, []);

  // Show the new value at once, then save it. If saving fails, go back to the old value.
  const updateLiveSandbox = useCallback(async (next: boolean) => {
    setLiveSandbox(next);
    setLiveSandboxError(null);
    try {
      const res = await fetch("/api/settings/live-sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveSandbox: next }),
      });
      if (!res.ok) throw new Error("save failed");
    } catch {
      setLiveSandbox(!next);
      setLiveSandboxError("Could not save this setting. Try again.");
    }
  }, []);

  return { liveSandbox, updateLiveSandbox, liveSandboxError };
}
