"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthShell, AuthDivider } from "@/components/auth/AuthShell";
import { CheckEmailScreen, EmailText } from "@/components/auth/CheckEmailScreen";
import { TextField } from "@/components/auth/TextField";
import { PasswordField } from "@/components/auth/PasswordField";
import { FormError } from "@/components/auth/FormError";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { authButtonClass } from "@/components/auth/styles";
import { useLoginForm, type LoginFormValues } from "@/hooks/useLoginForm";
import { loginCopy, oauthLabel } from "@/lib/data";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  /** Called with the submitted values once login succeeds. */
  onSubmit?: (values: LoginFormValues) => void;
  /** Replace the heading, e.g. on the "session expired" page. */
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  /** Set to false to hide the "Create an account" line. */
  showFooter?: boolean;
}

export function LoginForm({
  onSubmit,
  title = loginCopy.title,
  subtitle = loginCopy.subtitle,
  icon,
  showFooter = true,
}: LoginFormProps) {
  const {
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
  } = useLoginForm(onSubmit);

  // The account exists, but the email link hasn't been clicked yet
  if (unverifiedEmail) {
    return (
      <CheckEmailScreen
        description={
          <>
            {loginCopy.unverifiedText} <EmailText>{unverifiedEmail}</EmailText>.
          </>
        }
        onResend={resendVerification}
        pitch="sent"
      />
    );
  }

  const busy = status === "submitting" || status === "success";

  let submitLabel: string = loginCopy.submitLabel;
  if (status === "submitting") submitLabel = loginCopy.submittingLabel;
  if (status === "success") submitLabel = loginCopy.redirectingLabel;

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      icon={icon}
      footer={showFooter ? loginCopy.footer : undefined}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <TextField
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={values.email}
          onChange={updateField("email")}
        />

        <PasswordField
          id="password"
          label="Password"
          placeholder="Your password"
          autoComplete="current-password"
          value={values.password}
          visible={showPassword}
          onChange={updateField("password")}
          onToggleVisibility={toggleShowPassword}
          trailingSlot={
            <Link
              href="/forgot-password"
              className="text-sub hover:text-foreground text-[13px] underline underline-offset-3"
            >
              {loginCopy.forgotLabel}
            </Link>
          }
        />

        <FormError message={error} />

        <Button type="submit" disabled={!canSubmit} className={cn(authButtonClass, "mt-1")}>
          {submitLabel}
        </Button>

        <AuthDivider />

        <GoogleButton label={oauthLabel} onClick={signInWithGoogle} disabled={busy} />
      </form>
    </AuthShell>
  );
}
