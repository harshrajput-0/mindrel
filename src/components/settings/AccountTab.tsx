"use client";

import { Button } from "@/components/ui/button";
import { accountCopy } from "@/lib/data/settings";

export function AccountTab() {
  return (
    <div className="flex flex-col gap-4 py-4">
      <div>
        <p className="mb-1 text-[12.5px] text-sub">Signed in as</p>
        <p className="text-sm text-foreground">{accountCopy.signedInAs}</p>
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
        className="h-auto w-full justify-start rounded-lg py-2.5 text-sm text-destructive"
      >
        {accountCopy.logoutLabel}
      </Button>
    </div>
  );
}
