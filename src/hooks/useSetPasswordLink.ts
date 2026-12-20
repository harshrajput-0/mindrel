"use client";

import { useState } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";

// For people who only use Google. Better Auth has no "set password" button for the browser,
// so we email them the same link as "forgot password". Opening it lets them choose a password,
// and Better Auth creates the email login for them.
export function useSetPasswordLink(email: string | undefined) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  async function sendLink() {
    if (!email || status === "submitting") return;
    setStatus("submitting");
    setError(null);

    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });

    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not send the email");
      return;
    }
    setStatus("success");
  }

  return { status, error, sendLink };
}
