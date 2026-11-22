"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/components/icons/BrandIcons";
import { AuthCard, AuthDivider } from "@/components/auth/AuthCard";
import { PasswordField } from "@/components/auth/PasswordField";
import { useRegisterForm, type RegisterFormValues } from "@/hooks/useRegisterForm";
import { registerCopy, oauthLabel } from "@/lib/data/auth";

interface RegisterFormProps {
  /** Called with the submitted values once "account creation" succeeds — wire up your API here. */
  onSubmit?: (values: RegisterFormValues) => void;
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const {
    values,
    showPassword,
    agreed,
    status,
    canSubmit,
    updateField,
    toggleShowPassword,
    toggleAgreed,
    handleSubmit,
  } = useRegisterForm(onSubmit);

  return (
    <AuthCard
      title={registerCopy.title}
      subtitle={registerCopy.subtitle}
      footer={registerCopy.footer}
      success={status === "success"}
      successTitle={registerCopy.successTitle}
      successMessage={registerCopy.successMessage}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
        <div>
          <Label htmlFor="name" className="mb-1.5 block text-[12.5px] font-normal text-sub">
            Name
          </Label>
          <Input
            id="name"
            placeholder="Your name"
            value={values.name}
            onChange={updateField("name")}
            className="h-auto rounded-lg py-2.5 text-sm"
          />
        </div>

        <div>
          <Label htmlFor="email" className="mb-1.5 block text-[12.5px] font-normal text-sub">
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
          placeholder="At least 8 characters"
          value={values.password}
          visible={showPassword}
          onChange={updateField("password")}
          onToggleVisibility={toggleShowPassword}
        />

        <label className="flex cursor-pointer items-start gap-2 text-[12.5px] text-sub">
          <input
            type="checkbox"
            checked={agreed}
            onChange={toggleAgreed}
            className="mt-0.5 h-3.5 w-3.5 rounded border-border accent-foreground"
          />
          <span>{registerCopy.agreementLabel}</span>
        </label>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-auto w-full rounded-lg py-2.5 text-sm"
        >
          {status === "submitting" ? registerCopy.submittingLabel : registerCopy.submitLabel}
        </Button>

        <AuthDivider />

        <Button
          type="button"
          variant="outline"
          className="h-auto w-full gap-2 rounded-lg py-2.5 text-sm"
        >
          <GoogleIcon className="h-4 w-4" />
          {oauthLabel}
        </Button>
      </form>
    </AuthCard>
  );
}
