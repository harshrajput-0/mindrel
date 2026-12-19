"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/components/icons/BrandIcons";
import { AuthCard, AuthDivider } from "@/components/auth/AuthCard";
import { PasswordField } from "@/components/auth/PasswordField";
import { useRegisterForm, type RegisterFormValues } from "@/hooks/useRegisterForm";
import { registerCopy, oauthLabel } from "@/lib/data";

interface RegisterFormProps {
  /** Called with the submitted values once "account creation" succeeds — wire up your API here. */
  onSubmit?: (values: RegisterFormValues) => void;
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const {
    values,
    showPassword,
    status,
    error,
    canSubmit,
    updateField,
    toggleShowPassword,
    handleSubmit,
    signUpWithGoogle,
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
          <Label htmlFor="name" className="text-sub mb-1.5 block text-[12.5px] font-normal">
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
          placeholder="At least 8 characters"
          value={values.password}
          visible={showPassword}
          onChange={updateField("password")}
          onToggleVisibility={toggleShowPassword}
        />

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-auto w-full rounded-lg py-2.5 text-sm"
        >
          {status === "submitting" ? registerCopy.submittingLabel : registerCopy.submitLabel}
        </Button>
        {error && (
          <p role="alert" className="text-[12.5px] text-red-500">
            {error}
          </p>
        )}
        <p className="text-sub text-center text-[12px]">{registerCopy.agreementNotice}</p>

        <AuthDivider />

        <Button
          type="button"
          variant="outline"
          onClick={signUpWithGoogle}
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
