"use client";

import { useState, type FormEvent } from "react";

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

const initialValues: ContactFormValues = { name: "", email: "", message: "" };

export function useContactForm(onSubmit?: (values: ContactFormValues) => void) {
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [showError, setShowError] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function updateField(field: keyof ContactFormValues) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const isValid =
      values.name.trim().length > 0 &&
      values.email.trim().length > 0 &&
      values.message.trim().length > 0;

    if (!isValid) {
      setShowError(true);
      return;
    }

    setShowError(false);
    setSubmitted(true);
    onSubmit?.(values);
  }

  return {
    values,
    showError,
    submitted,
    updateField,
    handleSubmit,
  };
}
