"use client";

import { Button } from "@/components/ui/button";
import { accountCopy } from "@/lib/data/settings";

export function AccountTab() {
  return (
    <div className="flex flex-col gap-4 py-4">
      <div>
        <p className="text-sub mb-1 text-[12.5px]">Signed in as</p>
        <p className="text-foreground text-sm">{accountCopy.signedInAs}</p>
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
        className="text-destructive h-auto w-full justify-start rounded-lg py-2.5 text-sm"
      >
        {accountCopy.logoutLabel}
      </Button>
    </div>
  );
}
