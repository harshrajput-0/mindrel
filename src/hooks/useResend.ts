"use client";

import { useEffect, useState } from "react";
import { RESEND_COOLDOWN_SECONDS } from "@/lib/constants";
import { checkEmailCopy } from "@/lib/data";

/**
 * Powers the "resend the link" button on the Check your email screen.
 * `sendEmail` should send the email and return an error message, or null if it worked.
 */
export function useResend(sendEmail: () => Promise<string | null>) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Count down one second at a time until the button can be used
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function resend() {
    setSending(true);
    setError(null);
    setNotice(null);

    const message = await sendEmail();

    setSending(false);
    if (message) {
      setError(message);
      return;
    }
    setNotice(checkEmailCopy.resendNotice);
    setSecondsLeft(RESEND_COOLDOWN_SECONDS);
  }

  return { secondsLeft, sending, notice, error, resend };
}
