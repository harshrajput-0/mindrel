"use client";

import { authClient } from "@/lib/auth/auth-client";
import { FormStatus } from "@/lib/types";
import { ChangeEvent, FormEvent, useState } from "react";

export function useForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (status === "submitting" || status === "success") return;
    setStatus("submitting");
    setError(null);

    const { error } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reset-password",
    });

    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not send reset email");
      return;
    }
    setStatus("success");
  }

  return {
    email,
    updateEmail: (e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value),
    status,
    error,
    canSubmit: email.trim() !== "" && status !== "submitting",
    handleSubmit,
  };
}
