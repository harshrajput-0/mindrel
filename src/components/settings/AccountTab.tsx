"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { accountCopy } from "@/lib/data";
import { signOut, deleteUser, useSession } from "@/lib/auth/auth-client";

export function AccountTab() {
  const { data: session } = useSession();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  function handleLogout() {
    void signOut({ fetchOptions: { onSuccess: () => router.push("/login") } });
  }

  async function handleDeleteAccount() {
    if (!confirm("Delete your account? This cannot be undone.")) return;
    setDeleting(true);
    setError(null);
    const { error } = await deleteUser();
    if (error) {
      setError(error.message ?? "Could not delete account");
      setDeleting(false);
      return;
    }
    router.push("/");
  }

  return (
    <div className="flex flex-col gap-4 py-4">
      <div>
        <p className="text-sub mb-1 text-[12.5px]">Signed in as</p>
        <p className="text-foreground text-sm">{session?.user.email ?? accountCopy.signedInAs}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-auto w-full justify-start rounded-lg py-2.5 text-sm"
      >
        {accountCopy.upgradeLabel}
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={handleLogout}
        className="h-auto w-full justify-start rounded-lg py-2.5 text-sm"
      >
        {accountCopy.logoutLabel}
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={handleDeleteAccount}
        disabled={deleting}
        className="text-destructive h-auto w-full justify-start rounded-lg py-2.5 text-sm"
      >
        {deleting ? "Deleting…" : "Delete account"}
      </Button>
      {error && (
        <p role="alert" className="text-[12.5px] text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
