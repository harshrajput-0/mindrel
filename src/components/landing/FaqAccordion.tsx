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
    <div className="mx-auto max-w-2xl">
      {seeAllHref && (
        <p className="mb-6 text-center">
          <Link
            href={seeAllHref}
            className="text-muted-foreground text-[13.5px] underline underline-offset-2"
          >
            See all FAQs
          </Link>
        </p>
      )}

      <Accordion
        type="single"
        collapsible
        value={value}
        onValueChange={onValueChange}
        className="w-full"
      >
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger className="text-[15px] font-medium">{item.question}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground max-w-xl text-sm leading-relaxed">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
