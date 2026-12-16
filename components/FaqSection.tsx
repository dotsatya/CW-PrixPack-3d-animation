"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/Reveal";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Populate with client-supplied FAQ questions and answers once provided.
 * Kept empty during prelaunch so no unapproved answers are published.
 */
export const CLIENT_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "demo-1",
    question: "Demo question 1 — Placeholder FAQ title?",
    answer:
      "Demo answer 1 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-2",
    question: "Demo question 2 — Placeholder FAQ title?",
    answer:
      "Demo answer 2 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-3",
    question: "Demo question 3 — Placeholder FAQ title?",
    answer:
      "Demo answer 3 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-4",
    question: "Demo question 4 — Placeholder FAQ title?",
    answer:
      "Demo answer 4 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
];

const SUGGESTED_FAQ_TOPICS = [
  "Current availability",
  "How it works",
  "Driver eligibility",
  "Pickup & drop-off locations",
  "Package types",
  "Shipper interest",
  "The PrixTrip relationship",
] as const;

interface FaqSectionProps {
  items?: readonly FaqItem[];
}

export function FaqSection({ items = CLIENT_FAQ_ITEMS }: FaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-border"
    >
      <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Reveal y={12} duration={0.44} className="lg:sticky lg:top-24">
              <h2
                id="faq-heading"
                className="font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2.125rem] lg:text-[2.375rem]"
              >
                FAQ
              </h2>
              <p className="mt-3 max-w-[46ch] text-base leading-[1.6] text-muted-foreground sm:mt-4">
                Answers on how PrixPack works for drivers and shippers will be
                published here using client-approved details ahead of launch.
              </p>
            </Reveal>
          </div>

          <Reveal y={12} delay={0.06} duration={0.44} className="lg:col-span-7">
            {items.length > 0 ? (
              <Accordion className="divide-y divide-border rounded-2xl border border-border bg-surface-1/40 px-5 sm:px-7">
                {items.map((item) => (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="border-border"
                  >
                    <AccordionTrigger className="min-h-[52px] items-center py-4 text-left font-display text-base font-medium leading-snug text-foreground hover:no-underline hover:text-signal sm:py-5 sm:text-[1.0625rem]">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-[0.9375rem] leading-[1.6] text-muted-foreground sm:text-base">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="rounded-2xl border border-border bg-surface-1 p-5 sm:p-7">
                <p className="font-display text-lg font-medium text-foreground">
                  Frequently asked questions are being finalized.
                </p>
                <p className="mt-2 text-[0.9375rem] leading-[1.6] text-muted-foreground sm:text-base">
                  Approved answers covering the topics below will appear here
                  once confirmed with the client:
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {SUGGESTED_FAQ_TOPICS.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
