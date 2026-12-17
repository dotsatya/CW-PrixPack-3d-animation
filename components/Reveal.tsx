"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const REVEAL_EASE = [0.23, 1, 0.32, 1] as const;

type RevealCallback = () => void;

const observedElements = new WeakMap<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observedElements.get(entry.target);
            if (cb) {
              observedElements.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { threshold: 0.18 },
    );
  }
  return sharedObserver;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Render wrapper tag; defaults to `"div"`. */
  as?: "div" | "li";
  /** Offset in pixels before settling; ignored when `prefers-reduced-motion` is set in CSS. */
  y?: number;
  x?: number;
  scale?: number;
  delay?: number;
  duration?: number;
  /** `"mount"` animates immediately (above the fold); `"view"` animates on scroll into view. */
  trigger?: "mount" | "view";
  dataIconTrigger?: boolean;
}

/**
 * Lightweight compositor-only reveal wrapper using CSS `opacity` + `transform`
 * with a single shared `IntersectionObserver` and automatic `prefers-reduced-motion`
 * fallback in CSS (opacity-only, no spatial travel).
 */
export function Reveal({
  children,
  className,
  as = "div",
  y = 12,
  x = 0,
  scale = 1,
  delay = 0,
  duration = 0.44,
  trigger = "view",
  dataIconTrigger,
}: RevealProps) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (trigger === "mount") {
      const raf = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = getSharedObserver();
    observedElements.set(el, () => setRevealed(true));
    observer.observe(el);

    return () => {
      observedElements.delete(el);
      observer.unobserve(el);
    };
  }, [trigger]);

  const style = {
    "--reveal-y": `${y}px`,
    "--reveal-x": `${x}px`,
    "--reveal-scale": String(scale),
    "--reveal-delay": `${Math.round(delay * 1000)}ms`,
    "--reveal-duration": `${Math.round(duration * 1000)}ms`,
  } as CSSProperties;

  const Tag = as;

  return (
    <Tag
      ref={ref}
      data-revealed={revealed ? "true" : "false"}
      data-icon-trigger={dataIconTrigger ? "" : undefined}
      style={style}
      className={cn("pp-reveal", className)}
    >
      {children}
    </Tag>
  );
}
