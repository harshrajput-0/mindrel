"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";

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
      setStatus("error");
      if (error.code === "EMAIL_NOT_VERIFIED") {
        setError(
          "Please verify your email first — check your inbox, or sign up again to resend the link.",
        );
      } else {
        setError(error.message ?? "Could not sign in");
      }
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

  const canSubmit =
    values.email.trim() !== "" && values.password.trim() !== "" && status !== "submitting";

  return {
    values,
    showPassword,
    status,
    error,
    canSubmit,
    updateField,
    toggleShowPassword,
    handleSubmit,
    signInWithGoogle,
  };
}
