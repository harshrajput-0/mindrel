// src/hooks/useResetPasswordForm.ts
"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";

export function useResetPasswordForm(token: string | null) {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) {
      setStatus("error");
      setError("This reset link is invalid or missing a token.");
      return;
    }
    if (status === "submitting" || status === "success") return;
    setStatus("submitting");
    setError(null);

    const { error } = await authClient.resetPassword({ newPassword: password, token });

    if (error) {
      setStatus("error");
      setError(error.message ?? "This link is invalid or has expired");
      return;
    }
    setStatus("success");
  }

  return {
    password,
    updatePassword: (e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value),
    status,
    error,
    canSubmit: password.length >= 8 && status !== "submitting", // keep in sync with minPasswordLength
    handleSubmit,
  };
}
