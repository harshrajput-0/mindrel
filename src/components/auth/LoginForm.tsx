"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/components/icons/BrandIcons";
import { AuthCard, AuthDivider } from "@/components/auth/AuthCard";
import { PasswordField } from "@/components/auth/PasswordField";
import { useLoginForm, type LoginFormValues } from "@/hooks/useLoginForm";
import { loginCopy, oauthLabel } from "@/lib/data";
import Link from "next/link";

interface LoginFormProps {
  /** Called with the submitted values once "login" succeeds — wire up your auth call here. */
  onSubmit?: (values: LoginFormValues) => void;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const {
    values,
    showPassword,
    status,
    error,
    canSubmit,
    updateField,
    toggleShowPassword,
    handleSubmit,
    signInWithGoogle,
  } = useLoginForm(onSubmit);

  return (
    <AuthCard
      title={loginCopy.title}
      subtitle={loginCopy.subtitle}
      footer={loginCopy.footer}
      success={status === "success"}
      successTitle={loginCopy.successTitle}
      successMessage={loginCopy.successMessage}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
        <div>
          <Label htmlFor="email" className="text-sub mb-1.5 block text-[12.5px] font-normal">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={updateField("email")}
            className="h-auto rounded-lg py-2.5 text-sm"
          />
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={values.password}
          visible={showPassword}
          onChange={updateField("password")}
          onToggleVisibility={toggleShowPassword}
          trailingSlot={
            <Link
              href="/forgot-password"
              className="text-sub text-[12.5px] underline underline-offset-2"
            >
              Forgot password?
            </Link>
          }
        />

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-auto w-full rounded-lg py-2.5 text-sm"
        >
          {status === "submitting" ? loginCopy.submittingLabel : loginCopy.submitLabel}
        </Button>
        {error && (
          <p role="alert" className="text-[12.5px] text-red-500">
            {error}
          </p>
        )}

        <AuthDivider />

        <Button
          type="button"
          variant="outline"
          onClick={signInWithGoogle}
          disabled={status === "submitting"}
          className="h-auto w-full gap-2 rounded-lg py-2.5 text-sm"
        >
          <GoogleIcon className="h-4 w-4" />
          {oauthLabel}
        </Button>
      </form>
    </AuthCard>
  );
}
