"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "pulsoicon-react";
import type { FaqItem } from "@/components/home/FaqSection";

const DynamicFaqAccordion = dynamic(
  () => import("@/components/home/FaqAccordion").then((m) => m.FaqAccordion),
  { ssr: false },
);

/**
 * Defers downloading `@base-ui/react/accordion` until the FAQ section
 * approaches the viewport (or is interacted with), while keeping identical
 * layout geometry in SSR HTML so CLS remains 0.
 */
export function LazyFaqAccordion({ items }: { items: readonly FaqItem[] }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [initialOpenId, setInitialOpenId] = useState<string | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || shouldLoad) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={hostRef}>
      {shouldLoad ? (
        <DynamicFaqAccordion items={items} initialOpenId={initialOpenId} />
      ) : (
        <div data-slot="accordion" className="flex w-full flex-col">
          {items.map((item) => (
            <div
              key={item.id}
              data-slot="accordion-item"
              className="border-border not-last:border-b"
            >
              <h3 className="flex">
                <button
                  type="button"
                  aria-expanded={false}
                  onClick={() => {
                    setInitialOpenId(item.id);
                    setShouldLoad(true);
                  }}
                  onPointerEnter={() => setShouldLoad(true)}
                  className="group/accordion-trigger relative flex min-h-[52px] flex-1 items-center justify-between gap-4 rounded-lg border border-transparent py-4 text-left font-display text-[0.9375rem] font-medium leading-snug text-foreground transition-all outline-none hover:text-signal focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:py-5 sm:text-[1.0625rem]"
                >
                  {item.question}
                  <ChevronDown
                    animated={false}
                    className="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </button>
              </h3>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
