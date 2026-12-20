"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";
import { deleteCopy } from "@/lib/data";

/**
 * @param hasPassword true for email accounts (they confirm with their password),
 *                    false for Google-only accounts (Better Auth checks the login is recent instead).
 */
export function useDeleteAccount(hasPassword: boolean) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  function clearError() {
    setError(null);
    if (status === "error") setStatus("idle");
  }

  const typedOk = typed.trim().toUpperCase() === deleteCopy.confirmWord;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || status === "success") return;
    setStatus("submitting");
    setError(null);

    const { error } = hasPassword
      ? await authClient.deleteUser({ password })
      : await authClient.deleteUser();

    if (error) {
      setStatus("error");
      // Better Auth says SESSION_EXPIRED when a Google login is too old to delete with
      setError(
        error.code === "SESSION_EXPIRED"
          ? deleteCopy.staleLoginError
          : (error.message ?? "Could not delete account"),
      );
      return;
    }
    setStatus("success");
  }

  /** Clears everything, so the dialog is fresh the next time it opens. */
  function reset() {
    setPassword("");
    setShowPassword(false);
    setTyped("");
    setStatus("idle");
    setError(null);
  }

  return {
    password,
    updatePassword: (e: ChangeEvent<HTMLInputElement>) => {
      setPassword(e.target.value);
      clearError();
    },
    showPassword,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    typed,
    updateTyped: (e: ChangeEvent<HTMLInputElement>) => {
      setTyped(e.target.value);
      clearError();
    },
    status,
    error,
    canSubmit:
      typedOk &&
      (!hasPassword || password !== "") &&
      status !== "submitting" &&
      status !== "success",
    handleSubmit,
    reset,
  };
}
