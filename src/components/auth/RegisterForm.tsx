"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthShell, AuthDivider } from "@/components/auth/AuthShell";
import { CheckEmailScreen, EmailText } from "@/components/auth/CheckEmailScreen";
import { TextField } from "@/components/auth/TextField";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { FormError } from "@/components/auth/FormError";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { authButtonClass } from "@/components/auth/styles";
import { useRegisterForm, type RegisterFormValues } from "@/hooks/useRegisterForm";
import { registerCopy, oauthLabel } from "@/lib/data";
import { cn } from "@/lib/utils";

interface RegisterFormProps {
  /** Called with the submitted values once the account is created. */
  onSubmit?: (values: RegisterFormValues) => void;
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const {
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
  } = useRegisterForm(onSubmit);

  // Better Auth emails a verification link right after sign-up, so the next step is the inbox.
  if (status === "success") {
    return (
      <CheckEmailScreen
        description={
          <>
            {registerCopy.sentText} <EmailText>{values.email.trim()}</EmailText>.{" "}
            {registerCopy.sentTextEnd}
          </>
        }
        onResend={resendVerification}
        pitch="sent"
      />
    );
  }

  const busy = status === "submitting";
  const legalLink = "text-sub hover:text-foreground underline underline-offset-3";

  return (
    <AuthShell
      title={registerCopy.title}
      subtitle={registerCopy.subtitle}
      footer={registerCopy.footer}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <TextField
          id="name"
          label="Name"
          placeholder="Your name"
          autoComplete="name"
          value={values.name}
          onChange={updateField("name")}
        />

        <TextField
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={values.email}
          onChange={updateField("email")}
        />

        <div>
          <PasswordField
            id="password"
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={values.password}
            visible={showPassword}
            onChange={updateField("password")}
            onToggleVisibility={toggleShowPassword}
          />
          <PasswordRules rules={passwordRules} />
        </div>

        <FormError message={error} />

        <Button type="submit" disabled={!canSubmit} className={cn(authButtonClass, "mt-1")}>
          {busy ? registerCopy.submittingLabel : registerCopy.submitLabel}
        </Button>

        <p className="text-sub text-center text-[12.5px] leading-relaxed">
          {registerCopy.agreementBefore}{" "}
          <Link href={registerCopy.terms.href} className={legalLink}>
            {registerCopy.terms.label}
          </Link>{" "}
          {registerCopy.agreementAnd}{" "}
          <Link href={registerCopy.privacy.href} className={legalLink}>
            {registerCopy.privacy.label}
          </Link>
          .
        </p>

        <AuthDivider />

        <GoogleButton label={oauthLabel} onClick={signUpWithGoogle} disabled={busy} />
      </form>
    </AuthShell>
  );
}
