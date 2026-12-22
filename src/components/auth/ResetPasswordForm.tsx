"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Clock, LockKeyhole } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { FormError } from "@/components/auth/FormError";
import { authButtonClass } from "@/components/auth/styles";
import { useResetPasswordForm } from "@/hooks/useResetPasswordForm";
import { resetCopy } from "@/lib/data";
import { cn } from "@/lib/utils";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  // Better Auth sends people here with ?error=... when the link was bad or expired
  const linkError = searchParams.get("error");

  const {
    values,
    showPassword,
    toggleShowPassword,
    updateField,
    passwordRules,
    status,
    error,
    canSubmit,
    handleSubmit,
  } = useResetPasswordForm(token);

  const linkButton = cn(
    buttonVariants(),
    authButtonClass,
    "inline-flex items-center justify-center",
  );

  // No token or a bad one: there is nothing to reset, so send them to ask for a new link
  if (!token || linkError) {
    return (
      <AuthShell
        title={resetCopy.invalidTitle}
        subtitle={resetCopy.invalidText}
        icon={<Clock className="h-6 w-6" />}
      >
        <Link href="/forgot-password" className={linkButton}>
          {resetCopy.requestLabel}
        </Link>
      </AuthShell>
    );
  }

  if (status === "success") {
    return (
      <AuthShell
        title={resetCopy.successTitle}
        subtitle={resetCopy.successText}
        icon={<Check className="h-6 w-6" strokeWidth={2.4} />}
        iconTone="success"
      >
        <Link href="/login" className={linkButton}>
          {resetCopy.loginLabel}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={resetCopy.title}
      subtitle={resetCopy.subtitle}
      icon={<LockKeyhole className="h-6 w-6" />}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <PasswordField
          id="password"
          label="New password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={values.password}
          visible={showPassword}
          onChange={updateField("password")}
          onToggleVisibility={toggleShowPassword}
        />

        <div>
          <PasswordField
            id="confirm"
            label="Confirm new password"
            placeholder="Type it again"
            autoComplete="new-password"
            value={values.confirm}
            visible={showPassword}
            onChange={updateField("confirm")}
            onToggleVisibility={toggleShowPassword}
          />
          <PasswordRules rules={passwordRules} />
        </div>

        <FormError message={error} />

        <Button type="submit" disabled={!canSubmit} className={cn(authButtonClass, "mt-1")}>
          {status === "submitting" ? resetCopy.submittingLabel : resetCopy.submitLabel}
        </Button>
      </form>
    </AuthShell>
  );
}
