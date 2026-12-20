import Link from "next/link";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";
import { EmailText } from "@/components/auth/CheckEmailScreen";
import { SetAuthPitch } from "@/components/auth/AuthPitchContext";
import { authButtonClass } from "@/components/auth/styles";
import { verifyCopy } from "@/lib/data";
import { cn } from "@/lib/utils";

// Shown when the person clicks the link in the verification email and it works.
export function EmailVerifiedScreen({ email }: { email: string }) {
  return (
    <AuthShell
      title={verifyCopy.verifiedTitle}
      subtitle={
        <>
          {verifyCopy.verifiedTextBefore} <EmailText>{email}</EmailText>.{" "}
          {verifyCopy.verifiedTextAfter}
        </>
      }
      icon={<Check className="h-6 w-6" strokeWidth={2.4} />}
      iconTone="success"
    >
      <SetAuthPitch pitch="verified" />
      <Link
        href="/chat"
        className={cn(buttonVariants(), authButtonClass, "inline-flex items-center justify-center")}
      >
        {verifyCopy.continueLabel}
      </Link>
      <p className="text-sub mt-4 text-center text-[13px]">{verifyCopy.verifiedNote}</p>
    </AuthShell>
  );
}
