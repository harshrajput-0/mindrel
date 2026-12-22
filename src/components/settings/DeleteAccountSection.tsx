"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordField } from "@/components/auth/PasswordField";
import { FormError } from "@/components/auth/FormError";
import { authInputClass } from "@/components/auth/styles";
import { useDeleteAccount } from "@/hooks/useDeleteAccount";
import { deleteCopy } from "@/lib/data";

interface DeleteAccountSectionProps {
  /** True if the account has an email + password login. */
  hasPassword: boolean;
  /** Still finding out how this person logs in. The button waits for that. */
  loading: boolean;
}

// The red box at the bottom of the Account tab, and the dialog it opens.
export function DeleteAccountSection({ hasPassword, loading }: DeleteAccountSectionProps) {
  const router = useRouter();
  const form = useDeleteAccount(hasPassword);
  const [open, setOpen] = useState(false);

  const done = form.status === "success";

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) return;

    form.reset();
    // The account is gone, so leave the app however the dialog was closed (button, X or Esc)
    if (done) {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <>
      <div className="border-destructive/40 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-destructive font-heading text-[15px] font-semibold">
            {deleteCopy.zoneTitle}
          </h3>
          <p className="text-sub mt-0.5 text-[13.5px]">{deleteCopy.zoneHint}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={() => setOpen(true)}
          className="text-destructive border-destructive/40 rounded-[10px]"
        >
          {deleteCopy.openLabel}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          {done ? (
            <DeletedBody onClose={() => handleOpenChange(false)} />
          ) : (
            <DeleteAccountForm
              form={form}
              hasPassword={hasPassword}
              onCancel={() => handleOpenChange(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

interface DeleteAccountFormProps {
  form: ReturnType<typeof useDeleteAccount>;
  hasPassword: boolean;
  onCancel: () => void;
}

function DeleteAccountForm({ form, hasPassword, onCancel }: DeleteAccountFormProps) {
  return (
    <form onSubmit={form.handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <div className="bg-destructive/10 text-destructive mb-3.5 flex h-11 w-11 items-center justify-center rounded-full">
          <Trash2 className="h-5 w-5" />
        </div>
        <DialogTitle className="font-heading text-xl font-semibold">
          {deleteCopy.dialogTitle}
        </DialogTitle>
        <DialogDescription className="text-foreground mt-2 text-sm">
          {deleteCopy.listIntro}
        </DialogDescription>

        <ul className="mt-3 grid gap-2">
          {deleteCopy.items.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-sm">
              <X className="text-destructive h-4 w-4 shrink-0" strokeWidth={2.2} />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-sub mt-3.5 text-sm">{deleteCopy.warning}</p>
      </div>

      {hasPassword ? (
        <PasswordField
          id="delete-password"
          label={deleteCopy.passwordLabel}
          autoComplete="current-password"
          value={form.password}
          visible={form.showPassword}
          onChange={form.updatePassword}
          onToggleVisibility={form.toggleShowPassword}
        />
      ) : (
        <p className="bg-panel text-sub rounded-[10px] p-3 text-[13.5px]">
          {deleteCopy.googleNote}
        </p>
      )}

      <div>
        <Label htmlFor="delete-confirm" className="mb-1.5 block text-[13.5px] font-medium">
          {deleteCopy.typeBefore} <b>{deleteCopy.confirmWord}</b> {deleteCopy.typeAfter}
        </Label>
        <Input
          id="delete-confirm"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={form.typed}
          onChange={form.updateTyped}
          className={authInputClass}
        />
      </div>

      <FormError message={form.error} />

      <div className="flex justify-end gap-2.5">
        <Button type="button" variant="outline" onClick={onCancel} className="rounded-[10px]">
          {deleteCopy.cancelLabel}
        </Button>
        <Button
          type="submit"
          disabled={!form.canSubmit}
          className="bg-destructive hover:bg-destructive/90 rounded-[10px] text-white dark:text-black"
        >
          {form.status === "submitting" ? deleteCopy.deletingLabel : deleteCopy.confirmLabel}
        </Button>
      </div>
    </form>
  );
}

function DeletedBody({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="bg-signal/10 text-signal mb-3.5 flex h-11 w-11 items-center justify-center rounded-full">
          <Check className="h-5 w-5" strokeWidth={2.4} />
        </div>
        <DialogTitle className="font-heading text-xl font-semibold">
          {deleteCopy.doneTitle}
        </DialogTitle>
        <DialogDescription className="text-foreground mt-2 text-sm">
          {deleteCopy.doneText}
        </DialogDescription>
      </div>
      <div className="flex justify-end">
        <Button type="button" onClick={onClose} className="rounded-[10px]">
          {deleteCopy.closeLabel}
        </Button>
      </div>
    </div>
  );
}
