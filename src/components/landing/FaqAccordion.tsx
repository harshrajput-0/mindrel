"use client";

import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useFaqAccordion } from "@/hooks/useAccordion";
import type { FaqItem } from "@/lib/types";

interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpenId?: string;
  seeAllHref?: string;
}

/**
 * Renders a list of FAQ items as a single-open accordion. All state lives
 * in useFaqAccordion — this component only wires the hook's value /
 * onValueChange into the shadcn Accordion and maps data to markup.
 */
export function FaqAccordion({ items, defaultOpenId, seeAllHref }: FaqAccordionProps) {
  const { value, onValueChange } = useFaqAccordion(defaultOpenId);

  return (
    <div className="w-full">
      <Accordion
        type="single"
        collapsible
        value={value}
        onValueChange={onValueChange}
        className="w-full"
      >
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger className="py-5 text-[17px] font-medium">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground max-w-[68ch] pb-6 text-[15.5px] leading-relaxed">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {seeAllHref && (
        <p className="mt-6">
          <Link
            href={seeAllHref}
            className="text-signal text-[14.5px] font-medium underline-offset-4 hover:underline"
          >
            See all FAQs →
          </Link>
        </p>
      )}
    </div>
  );
}
