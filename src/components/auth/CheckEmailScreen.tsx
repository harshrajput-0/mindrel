"use client";

import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { FormError } from "@/components/auth/FormError";
import { useAuthPitch } from "@/components/auth/AuthPitchContext";
import { useResend } from "@/hooks/useResend";
import { checkEmailCopy, type AuthPitchKey } from "@/lib/data";

interface CheckEmailScreenProps {
  /** The sentence under the title. Usually mentions the email address. */
  description: ReactNode;
  /** Sends the email again. Return an error message, or null if it worked. */
  onResend: () => Promise<string | null>;
  /** Changes the side panel text while this screen is showing. */
  pitch?: AuthPitchKey;
}

// Shown after sign-up, after "forgot password", and when someone logs in before verifying.
export function CheckEmailScreen({ description, onResend, pitch }: CheckEmailScreenProps) {
  useAuthPitch(pitch);
  const { secondsLeft, sending, notice, error, resend } = useResend(onResend);

  const waiting = secondsLeft > 0;
  let buttonLabel: string = checkEmailCopy.resendLabel;
  if (waiting) buttonLabel = `resend in ${secondsLeft}s`;
  if (sending) buttonLabel = checkEmailCopy.resendingLabel;

  return (
    <AuthShell
      title={checkEmailCopy.title}
      subtitle={description}
      icon={<Mail className="h-6 w-6" />}
      footer={{ linkLabel: checkEmailCopy.backLabel, href: "/login" }}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sub text-center text-sm">
          {checkEmailCopy.hint}{" "}
          <button
            type="button"
            onClick={resend}
            disabled={waiting || sending}
            className="text-foreground underline underline-offset-3 disabled:no-underline disabled:opacity-60"
          >
            {buttonLabel}
          </button>
        </p>

        {notice && (
          <p role="status" className="text-sub text-center text-[13.5px]">
            {notice}
          </p>
        )}
        <FormError message={error} />
      </div>
    </AuthShell>
  );
}

/** The email address inside a sentence. It never splits across lines in the middle of a word. */
export function EmailText({ children }: { children: ReactNode }) {
  return <span className="text-foreground font-medium wrap-anywhere">{children}</span>;
}
