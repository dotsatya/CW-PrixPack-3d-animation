"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqItem } from "@/components/home/FaqSection";

interface FaqAccordionProps {
  items: readonly FaqItem[];
  initialOpenId?: string | null;
}

export function FaqAccordion({ items, initialOpenId }: FaqAccordionProps) {
  return (
    <Accordion defaultValue={initialOpenId ? [initialOpenId] : undefined}>
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id} className="border-border">
          <AccordionTrigger className="min-h-[52px] items-center gap-4 py-4 text-left font-display text-[0.9375rem] font-medium leading-snug text-foreground hover:no-underline hover:text-signal sm:py-5 sm:text-[1.0625rem]">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className="pb-4 text-[0.9375rem] leading-[1.62] text-muted-foreground sm:pb-5 sm:text-base">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
