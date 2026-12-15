"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export const REVEAL_EASE = [0.23, 1, 0.32, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Offset in pixels before settling; ignored when `prefers-reduced-motion` is set. */
  y?: number;
  x?: number;
  scale?: number;
  delay?: number;
  duration?: number;
  /** `"mount"` animates immediately (above the fold); `"view"` animates on scroll into view. */
  trigger?: "mount" | "view";
}

/**
 * Compositor-only reveal wrapper using `opacity` and `transform` with strong ease-out
 * and automatic `prefers-reduced-motion` fallback (opacity-only, no spatial travel).
 */
export function Reveal({
  children,
  className,
  y = 12,
  x = 0,
  scale = 1,
  delay = 0,
  duration = 0.44,
  trigger = "view",
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const initial = shouldReduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y, x, scale };

  const target = shouldReduceMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, x: 0, scale: 1 };

  const transition = {
    duration: shouldReduceMotion ? 0.2 : duration,
    delay: shouldReduceMotion ? 0 : delay,
    ease: REVEAL_EASE,
  };

  if (trigger === "mount") {
    return (
      <motion.div
        initial={initial}
        animate={target}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={{ once: true, amount: 0.18 }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
