"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";
import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from "@/lib/constants";

export function useResetPasswordForm(token: string | null) {
  const [values, setValues] = useState({ password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  function updateField(field: "password" | "confirm") {
    return (e: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  const lengthOk =
    values.password.length >= MIN_PASSWORD_LENGTH && values.password.length <= MAX_PASSWORD_LENGTH;
  const matches = values.password.length > 0 && values.password === values.confirm;

  // The checklist shown under the password fields
  const passwordRules = [
    { label: `${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters`, met: lengthOk },
    { label: "Passwords match", met: matches },
  ];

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

    const { error } = await authClient.resetPassword({ newPassword: values.password, token });

    if (error) {
      setStatus("error");
      setError(error.message ?? "This link is invalid or has expired");
      return;
    }
    setStatus("success");
  }

  return {
    values,
    showPassword,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    updateField,
    passwordRules,
    status,
    error,
    canSubmit: lengthOk && matches && status !== "submitting" && status !== "success",
    handleSubmit,
  };
}
