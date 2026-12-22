"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "pulsoicon-react";
import { DRIVER_ONBOARDING_DESTINATION } from "@/lib/prixpack-config";
import { cn } from "@/lib/utils";

interface DriverOnboardingLinkProps {
  children?: ReactNode;
  className?: string;
  variant?: "primary" | "outline" | "nav";
  showIcon?: boolean;
  onClick?: () => void;
}

/**
 * Shared CTA link wired to `DRIVER_ONBOARDING_DESTINATION` in `lib/prixpack-config.ts`.
 * Switches cleanly between an internal Next.js route and an external PrixTrip URL.
 */
export function DriverOnboardingLink({
  children,
  className,
  variant = "primary",
  showIcon = true,
  onClick,
}: DriverOnboardingLinkProps) {
  const { href, isExternal, label } = DRIVER_ONBOARDING_DESTINATION;

  const baseStyles =
    "pp-pressable group inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal-bright";

  const variantStyles = {
    primary:
      "min-h-[42px] bg-signal px-5 text-[0.8125rem] font-semibold text-primary-foreground shadow-[0_12px_30px_-10px_rgba(34,197,94,0.6)] hover:bg-signal-bright sm:min-h-[48px] sm:px-6 sm:text-[0.9375rem]",
    outline:
      "min-h-[42px] border border-white/15 bg-white/[0.04] px-5 text-[0.8125rem] text-foreground hover:border-signal-bright/45 hover:bg-white/[0.08] sm:min-h-[48px] sm:px-6 sm:text-[0.9375rem]",
    nav: "min-h-[40px] border border-signal-bright/40 bg-signal/10 px-4 text-xs font-medium tracking-tight text-foreground hover:border-signal-bright/70 hover:bg-signal/20 sm:text-sm",
  }[variant];

  const icon = showIcon ? (
    isExternal ? (
      <ArrowUpRight className="size-4 shrink-0 text-current" aria-hidden="true" />
    ) : (
      <ArrowRight className="size-4 shrink-0 text-current" aria-hidden="true" />
    )
  ) : null;

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={cn(baseStyles, variantStyles, className)}
      >
        <span>{children ?? label}</span>
        {icon}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(baseStyles, variantStyles, className)}
    >
      <span>{children ?? label}</span>
      {icon}
    </Link>
  );
}
