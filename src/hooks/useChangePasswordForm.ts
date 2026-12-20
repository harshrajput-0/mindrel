"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";
import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from "@/lib/constants";

const emptyValues = { current: "", next: "", confirm: "" };

export function useChangePasswordForm() {
  const [values, setValues] = useState(emptyValues);
  const [showPassword, setShowPassword] = useState(false);
  // On by default: after a password change, other devices should have to log in again
  const [logoutOthers, setLogoutOthers] = useState(true);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  // What the person chose when they pressed the button (the checkbox may change later)
  const [loggedOutOthers, setLoggedOutOthers] = useState(false);

  function updateField(field: keyof typeof emptyValues) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
      if (status === "error") setStatus("idle");
      setError(null);
    };
  }

  const lengthOk =
    values.next.length >= MIN_PASSWORD_LENGTH && values.next.length <= MAX_PASSWORD_LENGTH;
  const matches = values.next.length > 0 && values.next === values.confirm;
  const different = values.next.length > 0 && values.next !== values.current;

  // The checklist shown under the password fields
  const passwordRules = [
    { label: `${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters`, met: lengthOk },
    { label: "Passwords match", met: matches },
    { label: "Different from your current password", met: different },
  ];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setError(null);

    const { error } = await authClient.changePassword({
      currentPassword: values.current,
      newPassword: values.next,
      revokeOtherSessions: logoutOthers,
    });

    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not change password");
      return;
    }
    setLoggedOutOthers(logoutOthers);
    setValues(emptyValues);
    setShowPassword(false);
    setStatus("success");
  }

  /** Clears everything, so the form is fresh the next time it opens. */
  function reset() {
    setValues(emptyValues);
    setShowPassword(false);
    setLogoutOthers(true);
    setStatus("idle");
    setError(null);
  }

  return {
    values,
    updateField,
    showPassword,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    logoutOthers,
    toggleLogoutOthers: () => setLogoutOthers((prev) => !prev),
    loggedOutOthers,
    passwordRules,
    status,
    error,
    canSubmit: values.current !== "" && lengthOk && matches && different && status !== "submitting",
    handleSubmit,
    reset,
  };
}
