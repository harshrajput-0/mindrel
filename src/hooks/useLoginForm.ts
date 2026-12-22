"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";
import { VERIFY_EMAIL_PATH } from "@/lib/constants";

export interface LoginFormValues {
  email: string;
  password: string;
}

const initialValues: LoginFormValues = { email: "", password: "" };

export function useLoginForm(onSubmit?: (values: LoginFormValues) => void) {
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  // Set when the account exists but the email link has not been clicked yet
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  function updateField(field: keyof LoginFormValues) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  function toggleShowPassword() {
    setShowPassword((prev) => !prev);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || status === "success") return;

    setStatus("submitting");
    setError(null);

    const { error } = await authClient.signIn.email({
      email: values.email.trim(),
      password: values.password,
      callbackURL: "/chat",
    });

    if (error) {
      if (error.code === "EMAIL_NOT_VERIFIED") {
        setStatus("idle");
        setUnverifiedEmail(values.email.trim());
        return;
      }
      setStatus("error");
      setError(error.message ?? "Could not sign in");
      return;
    }

    setStatus("success");
    onSubmit?.(values);
  }

  async function signInWithGoogle() {
    setStatus("submitting");
    setError(null);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/chat",
    });
    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not sign in with Google");
    }
  }

  // Sends the verification link again. Returns an error message, or null if it worked.
  async function resendVerification() {
    const { error } = await authClient.sendVerificationEmail({
      email: unverifiedEmail ?? values.email.trim(),
      callbackURL: VERIFY_EMAIL_PATH,
    });
    return error ? (error.message ?? "Could not send the email") : null;
  }

  const canSubmit =
    values.email.trim() !== "" &&
    values.password.trim() !== "" &&
    status !== "submitting" &&
    status !== "success";

  return {
    values,
    showPassword,
    status,
    error,
    unverifiedEmail,
    canSubmit,
    updateField,
    toggleShowPassword,
    handleSubmit,
    signInWithGoogle,
    resendVerification,
  };
}
