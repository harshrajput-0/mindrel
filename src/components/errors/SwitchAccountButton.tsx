"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "@/components/errors/ErrorScreen";
import { authClient } from "@/lib/auth/auth-client";
import { forbiddenCopy } from "@/lib/data";

// Logs out, then goes to the login page. (A logged-in person is sent away from /login, so we log out first.)
export function SwitchAccountButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function switchAccount() {
    setBusy(true);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <ActionButton variant="outline" onClick={switchAccount} disabled={busy}>
      {busy ? forbiddenCopy.switchingLabel : forbiddenCopy.switchLabel}
    </ActionButton>
  );
}
