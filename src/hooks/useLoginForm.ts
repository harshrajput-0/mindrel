"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";

export interface LoginFormValues {
  email: string;
  password: string;
}

const initialValues: LoginFormValues = { email: "", password: "" };

export function useLoginForm(onSubmit?: (values: LoginFormValues) => void) {
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");

  function updateField(field: keyof LoginFormValues) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  function toggleShowPassword() {
    setShowPassword((prev) => !prev);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || status === "success") return;

    setStatus("submitting");
    // Simulated request — wire this up to your auth provider, e.g.
    // await fetch("/api/login", { method: "POST", body: JSON.stringify(values) })
    window.setTimeout(() => {
      setStatus("success");
      onSubmit?.(values);
    }, 700);
  }

  const canSubmit =
    values.email.trim() !== "" &&
    values.password.trim() !== "" &&
    status !== "submitting";

  return {
    values,
    showPassword,
    status,
    canSubmit,
    updateField,
    toggleShowPassword,
    handleSubmit,
  };
}
