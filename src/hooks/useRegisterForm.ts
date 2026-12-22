"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";
import { authClient } from "@/lib/auth/auth-client";
import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH, VERIFY_EMAIL_PATH } from "@/lib/constants";

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
}

const initialValues: RegisterFormValues = { name: "", email: "", password: "" };

export function useRegisterForm(onSubmit?: (values: RegisterFormValues) => void) {
  const [values, setValues] = useState<RegisterFormValues>(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  // After "Continue with Google", the browser's Back button can restore this page from its
  // back/forward cache with the old "submitting" state. Reset it when that happens.
  useEffect(() => {
    function handlePageShow(e: PageTransitionEvent) {
      if (e.persisted) {
        setStatus("idle");
        setError(null);
      }
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  function updateField(field: keyof RegisterFormValues) {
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

    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      callbackURL: VERIFY_EMAIL_PATH, // the verification link lands on /verify-email
    });

    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not register");
      return;
    }

    setStatus("success");
    onSubmit?.(values);
  }

  async function signUpWithGoogle() {
    setStatus("submitting");
    setError(null);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/chat",
    });

    if (error) {
      setStatus("error");
      setError(error.message ?? "Could not sign up with Google");
    }
  }

  const passwordLengthOk =
    values.password.length >= MIN_PASSWORD_LENGTH && values.password.length <= MAX_PASSWORD_LENGTH;

  // The checklist shown under the password field
  const passwordRules = [
    { label: `${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters`, met: passwordLengthOk },
  ];

  // Sends the verification link again. Returns an error message, or null if it worked.
  async function resendVerification() {
    const { error } = await authClient.sendVerificationEmail({
      email: values.email.trim(),
      callbackURL: VERIFY_EMAIL_PATH,
    });
    return error ? (error.message ?? "Could not send the email") : null;
  }

  const canSubmit =
    values.name.trim() !== "" &&
    values.email.trim() !== "" &&
    passwordLengthOk &&
    status !== "submitting" &&
    status !== "success";

  return {
    values,
    showPassword,
    status,
    error,
    canSubmit,
    passwordRules,
    updateField,
    toggleShowPassword,
    handleSubmit,
    signUpWithGoogle,
    resendVerification,
  };
}
