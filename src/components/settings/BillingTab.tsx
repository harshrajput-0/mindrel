"use client";

import { Button } from "@/components/ui/button";
import { billingCopy } from "@/lib/data";

// Placeholder billing screen: plan, payment method, history. Wire up to the
// real billing provider (Stripe, etc.) once that's in place.
export function BillingTab() {
  return (
    <div className="flex flex-col">
      <h3 className="text-sub mb-5 text-[11px] font-semibold tracking-wider uppercase">
        {billingCopy.planTitle}
      </h3>
      <div className="flex items-center justify-between gap-4 pb-8">
        <div>
          <p className="text-foreground text-sm font-medium">{billingCopy.planName}</p>
          <p className="text-sub text-xs">{billingCopy.planHint}</p>
        </div>
        <Button type="button" variant="outline" className="h-auto rounded-lg py-2 text-sm">
          {billingCopy.upgradeLabel}
        </Button>
      </div>

      <h3 className="text-sub border-border mb-4 border-t pt-9 text-[11px] font-semibold tracking-wider uppercase">
        {billingCopy.paymentTitle}
      </h3>
      <div className="flex items-center justify-between gap-4 pb-8">
        <div>
          <p className="text-foreground text-sm font-medium">{billingCopy.noCardTitle}</p>
          <p className="text-sub text-xs">{billingCopy.noCardHint}</p>
        </div>
        <Button type="button" variant="outline" className="h-auto rounded-lg py-2 text-sm">
          {billingCopy.addCardLabel}
        </Button>
      </div>

      <h3 className="text-sub border-border mb-3 border-t pt-9 text-[11px] font-semibold tracking-wider uppercase">
        {billingCopy.historyTitle}
      </h3>
      <p className="text-sub text-sm">{billingCopy.historyEmpty}</p>
    </div>
  );
}
