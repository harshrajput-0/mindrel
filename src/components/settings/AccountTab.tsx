"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DeleteAccountSection } from "@/components/settings/DeleteAccountSection";
import { useSignInMethods } from "@/hooks/useSignInMethods";
import { accountCopy } from "@/lib/data";
import { signOut, useSession } from "@/lib/auth/auth-client";

export function AccountTab() {
  const { data: session } = useSession();
  const { loading, hasPassword } = useSignInMethods();
  const router = useRouter();

  function handleLogout() {
    void signOut({ fetchOptions: { onSuccess: () => router.push("/login") } });
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sub mb-1.5 text-[12.5px]">Signed in as</p>
        <p className="text-foreground text-sm">{session?.user.email ?? accountCopy.signedInAs}</p>
      </div>

      {/* Billing is not built yet
      <Button
        type="button"
        variant="outline"
        className="h-auto w-full justify-start rounded-lg py-2.5 text-sm"
      >
        {accountCopy.upgradeLabel}
      </Button>
      */}

      <Button
        type="button"
        variant="outline"
        onClick={handleLogout}
        className="h-auto w-full justify-start rounded-lg py-2.5 text-sm"
      >
        {accountCopy.logoutLabel}
      </Button>

      <div className="mt-5">
        <DeleteAccountSection hasPassword={hasPassword} loading={loading} />
      </div>
    </div>
  );
}
