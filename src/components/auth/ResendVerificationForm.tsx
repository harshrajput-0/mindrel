"use client";

import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";
import { CheckEmailScreen, EmailText } from "@/components/auth/CheckEmailScreen";
import { useAuthPitch } from "@/components/auth/AuthPitchContext";
import { TextField } from "@/components/auth/TextField";
import { FormError } from "@/components/auth/FormError";
import { authButtonClass } from "@/components/auth/styles";
import { useResendVerificationForm } from "@/hooks/useResendVerificationForm";
import { verifyCopy } from "@/lib/data";
import { cn } from "@/lib/utils";

interface ResendVerificationFormProps {
  /** "expired" if Better Auth said TOKEN_EXPIRED, otherwise "invalid". */
  reason: "expired" | "invalid";
}

// Shown when the verification link was too old, already used, or broken.
export function ResendVerificationForm({ reason }: ResendVerificationFormProps) {
  const { email, updateEmail, status, error, canSubmit, handleSubmit, resendLink } =
    useResendVerificationForm();

  useAuthPitch("expired");

  // A new link was sent: the usual "Check your email" screen takes over
  if (status === "success") {
    return (
      <CheckEmailScreen
        description={
          <>
            {verifyCopy.sentTextBefore} <EmailText>{email.trim()}</EmailText>.{" "}
            {verifyCopy.sentTextAfter}
          </>
        }
        onResend={resendLink}
        pitch="sent"
      />
    );
  }

  return (
    <AuthShell
      title={reason === "expired" ? verifyCopy.expiredTitle : verifyCopy.invalidTitle}
      subtitle={verifyCopy.problemText}
      icon={<Clock className="h-6 w-6" />}
      footer={{ linkLabel: "Back to log in", href: "/login" }}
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
          {status === "submitting" ? verifyCopy.submittingLabel : verifyCopy.submitLabel}
        </Button>
      </form>
    </AuthShell>
  );
}
