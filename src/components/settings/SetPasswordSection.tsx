"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/auth/FormError";
import { EmailText } from "@/components/auth/CheckEmailScreen";
import { useSetPasswordLink } from "@/hooks/useSetPasswordLink";
import { securityCopy } from "@/lib/data";

// Set Password Section for people who login using OAuth without seeting a password
export function SetPasswordSection({ email }: { email: string | undefined }) {
  const { status, error, sendLink } = useSetPasswordLink(email);

  return (
    <div className="flex flex-col gap-3">
      <div className="border-border flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">{securityCopy.noPasswordTitle}</p>
          <p className="text-sub mt-0.5 text-[13.5px]">{securityCopy.noPasswordHint}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={sendLink}
          disabled={!email || status === "submitting" || status === "success"}
          className="rounded-[10px]"
        >
          {status === "submitting" ? securityCopy.sendingLabel : securityCopy.setButton}
        </Button>
      </div>

      {status === "success" && email && (
        <p
          role="status"
          className="bg-signal/10 text-foreground flex items-start gap-2.5 rounded-xl p-3.5 text-sm"
        >
          <Check className="text-signal mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span>
            {securityCopy.setSentBefore} <EmailText>{email}</EmailText> {securityCopy.setSentAfter}
          </span>
        </p>
      )}

      <FormError message={error} />
    </div>
  );
}
