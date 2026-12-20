"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";

export function useForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  // Asks Better Auth to email the reset link. Returns an error message, or null if it worked.
  async function sendLink() {
    const { error } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reset-password",
    });
    return error ? (error.message ?? "Could not send reset email") : null;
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
