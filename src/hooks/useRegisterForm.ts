"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { FormStatus } from "@/lib/types";

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
}

const initialValues: RegisterFormValues = { name: "", email: "", password: "" };

export function useRegisterForm(onSubmit?: (values: RegisterFormValues) => void) {
  const [values, setValues] = useState<RegisterFormValues>(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");

  function updateField(field: keyof RegisterFormValues) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  function toggleShowPassword() {
    setShowPassword((prev) => !prev);
  }

  function toggleAgreed() {
    setAgreed((prev) => !prev);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || status === "success") return;

    setStatus("submitting");
    // Simulated request — wire this up to your auth provider, e.g.
    // await fetch("/api/register", { method: "POST", body: JSON.stringify(values) })
    window.setTimeout(() => {
      setStatus("success");
      onSubmit?.(values);
    }, 700);
  }

  const canSubmit =
    values.name.trim() !== "" &&
    values.email.trim() !== "" &&
    values.password.trim() !== "" &&
    agreed &&
    status !== "submitting";

  return {
    values,
    showPassword,
    agreed,
    status,
    canSubmit,
    updateField,
    toggleShowPassword,
    toggleAgreed,
    handleSubmit,
  };
}
