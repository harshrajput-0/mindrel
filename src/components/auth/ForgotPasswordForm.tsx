"use client";

import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";
import { CheckEmailScreen, EmailText } from "@/components/auth/CheckEmailScreen";
import { TextField } from "@/components/auth/TextField";
import { FormError } from "@/components/auth/FormError";
import { authButtonClass } from "@/components/auth/styles";
import { useForgotPasswordForm } from "@/hooks/useForgotPasswordForm";
import { forgotCopy } from "@/lib/data";
import { KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";

export function ForgotPasswordForm() {
  const { email, updateEmail, status, error, canSubmit, handleSubmit, resendLink } =
    useForgotPasswordForm();

  if (status === "success") {
    return (
      <CheckEmailScreen
        description={
          <>
            {forgotCopy.sentTextBefore} <EmailText>{email.trim()}</EmailText>,{" "}
            {forgotCopy.sentTextAfter}
          </>
        }
        onResend={resendLink}
      />
    );
  }

  return (
    <AuthShell
      title={forgotCopy.title}
      subtitle={forgotCopy.subtitle}
      icon={<KeyRound className="h-6 w-6" />}
      footer={forgotCopy.footer}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <TextField
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={updateEmail}
        />

        <FormError message={error} />

        <Button type="submit" disabled={!canSubmit} className={cn(authButtonClass, "mt-1")}>
          {status === "submitting" ? forgotCopy.submittingLabel : forgotCopy.submitLabel}
        </Button>
      </form>
    </AuthShell>
  );
}
