// src/hooks/useChangePasswordForm.ts
"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";

export function useChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setError(null);

    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true, // log out other devices on a password change
    });

    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not change password");
      return;
    }
    setStatus("success");
    setCurrentPassword("");
    setNewPassword("");
  }

  return {
    currentPassword,
    newPassword,
    updateCurrent: (e: ChangeEvent<HTMLInputElement>) => setCurrentPassword(e.target.value),
    updateNew: (e: ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value),
    status,
    error,
    canSubmit: currentPassword !== "" && newPassword.length >= 8 && status !== "submitting",
    handleSubmit,
  };
}
