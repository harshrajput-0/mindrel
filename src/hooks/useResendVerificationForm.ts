"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";
import { VERIFY_EMAIL_PATH } from "@/lib/constants";

// Used when a verification link has expired: ask for the email again and send a fresh link.
export function useResendVerificationForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  // Sends the link. Returns an error message, or null if it worked.
  async function sendLink() {
    const { error } = await authClient.sendVerificationEmail({
      email: email.trim(),
      callbackURL: VERIFY_EMAIL_PATH,
    });
    return error ? (error.message ?? "Could not send the email") : null;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || status === "success") return;
    setStatus("submitting");
    setError(null);

    const message = await sendLink();

    if (message) {
      setStatus("error");
      setError(message);
      return;
    }
    setStatus("success");
  }

  return {
    email,
    updateEmail: (e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value),
    status,
    error,
    canSubmit: email.trim() !== "" && status !== "submitting" && status !== "success",
    handleSubmit,
    resendLink: sendLink,
  };
}
