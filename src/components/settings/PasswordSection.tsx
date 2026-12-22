"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { FormError } from "@/components/auth/FormError";
import { useChangePasswordForm } from "@/hooks/useChangePasswordForm";
import { securityCopy } from "@/lib/data";

// For people who log in with email and password: a row that opens the "change password" form.
export function PasswordSection() {
  const form = useChangePasswordForm();
  const [open, setOpen] = useState(false);

  const done = form.status === "success";

  function openForm() {
    form.reset();
    setOpen(true);
  }

  function closeForm() {
    setOpen(false);
    form.reset();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="border-border flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">{securityCopy.changeTitle}</p>
          <p className="text-sub mt-0.5 text-[13.5px]">{securityCopy.changeHint}</p>
        </div>
        <Button type="button" variant="outline" onClick={openForm} className="rounded-[10px]">
          {securityCopy.changeButton}
        </Button>
      </div>

      {done && (
        <p
          role="status"
          className="bg-signal/10 text-foreground flex items-start gap-2.5 rounded-xl p-3.5 text-sm"
        >
          <Check className="text-signal mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span>
            <b className="font-medium">{securityCopy.successTitle}.</b>{" "}
            {form.loggedOutOthers && securityCopy.successOthers}
          </span>
        </p>
      )}

      {open && !done && (
        <form
          onSubmit={form.handleSubmit}
          noValidate
          className="bg-panel border-border flex flex-col gap-4 rounded-xl border p-4"
        >
          <PasswordField
            id="current-password"
            label={securityCopy.currentLabel}
            placeholder="Your current password"
            autoComplete="current-password"
            value={form.values.current}
            visible={form.showPassword}
            onChange={form.updateField("current")}
            onToggleVisibility={form.toggleShowPassword}
            trailingSlot={
              <Link
                href="/forgot-password"
                className="text-sub hover:text-foreground text-[13px] underline underline-offset-3"
              >
                {securityCopy.forgotLabel}
              </Link>
            }
          />

          <PasswordField
            id="new-password"
            label={securityCopy.newLabel}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={form.values.next}
            visible={form.showPassword}
            onChange={form.updateField("next")}
            onToggleVisibility={form.toggleShowPassword}
          />

          <div>
            <PasswordField
              id="confirm-password"
              label={securityCopy.confirmLabel}
              placeholder="Type it again"
              autoComplete="new-password"
              value={form.values.confirm}
              visible={form.showPassword}
              onChange={form.updateField("confirm")}
              onToggleVisibility={form.toggleShowPassword}
            />
            <PasswordRules rules={form.passwordRules} />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.logoutOthers}
              onChange={form.toggleLogoutOthers}
              className="accent-signal mt-0.5 h-[18px] w-[18px]"
            />
            <span>
              {securityCopy.logoutOthersLabel}
              <small className="text-sub block text-[13px]">{securityCopy.logoutOthersHint}</small>
            </span>
          </label>

          <FormError message={form.error} />

          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={closeForm} className="rounded-[10px]">
              {securityCopy.cancelLabel}
            </Button>
            <Button type="submit" disabled={!form.canSubmit} className="rounded-[10px]">
              {form.status === "submitting" ? securityCopy.savingLabel : securityCopy.saveLabel}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
