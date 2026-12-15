"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.44, ease: EASE_OUT }}
    >
      {children}
    </MotionConfig>
  );
}
