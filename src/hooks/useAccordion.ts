"use client";

import { useState } from "react";

/**
 * Drives a single-open accordion (shadcn/Radix Accordion in "single" mode).
 * Pure state — no markup. `value` maps 1:1 to the Radix Accordion `value`
 * prop; pass `onValueChange` straight through.
 */
export function useFaqAccordion(defaultOpenId: string | undefined = undefined) {
  const [value, setValue] = useState<string | undefined>(defaultOpenId);

  return {
    value,
    onValueChange: setValue,
  };
}
