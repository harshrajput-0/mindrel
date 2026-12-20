"use client";

import { Mail } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { GoogleIcon } from "@/components/icons/BrandIcons";
import { PasswordSection } from "@/components/settings/PasswordSection";
import { SetPasswordSection } from "@/components/settings/SetPasswordSection";
import { useSignInMethods } from "@/hooks/useSignInMethods";
import { useSession } from "@/lib/auth/auth-client";
import { securityCopy } from "@/lib/data";

const chipClass =
  "bg-panel border-border inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[13.5px]";

export function SecurityTab() {
  const { data: session } = useSession();
  const { loading, hasPassword, hasGoogle } = useSignInMethods();

  return (
    <div className="flex flex-col gap-6 py-4">
      <section>
        <h3 className="font-heading text-[15px] font-semibold">{securityCopy.methodsTitle}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {loading && <Skeleton className="h-7 w-40 rounded-full" />}
          {hasPassword && (
            <span className={chipClass}>
              <Mail className="h-3.5 w-3.5" />
              {securityCopy.emailMethod}
            </span>
          )}
          {hasGoogle && (
            <span className={chipClass}>
              <GoogleIcon className="h-3.5 w-3.5" />
              {securityCopy.googleMethod}
            </span>
          )}
        </div>
      </section>

      <section>
        <h3 className="font-heading mb-3 text-[15px] font-semibold">
          {securityCopy.passwordTitle}
        </h3>
        {loading ? (
          <Skeleton className="h-[74px] w-full rounded-xl" />
        ) : hasPassword ? (
          <PasswordSection />
        ) : (
          <SetPasswordSection email={session?.user.email} />
        )}
      </section>
    </div>
  );
}
