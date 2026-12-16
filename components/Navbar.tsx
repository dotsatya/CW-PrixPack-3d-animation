"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "pulsoicon-react";
import { NAV_LINKS } from "@/lib/prixpack-config";
import { BrandMark } from "@/components/BrandMark";
import { DriverOnboardingLink } from "@/components/DriverOnboardingLink";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/85 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 lg:px-12">
        <Link
          href="/"
          className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal-bright"
          aria-label="PrixPack by PrixTrip home"
        >
          <BrandMark />
          <div className="flex flex-col leading-none">
            <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-foreground">
              PrixPack
            </span>
            <span className="mt-1 font-mono text-[9.5px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
              By PrixTrip
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 md:flex lg:gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[0.9375rem] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <DriverOnboardingLink variant="nav" />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="pp-pressable inline-flex size-11 items-center justify-center rounded-xl border border-border bg-surface-2 text-foreground active:bg-surface-3 hover:border-signal-bright/40 md:hidden"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-panel"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface-1/95 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-3.5 backdrop-blur-md sm:px-8 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="pp-pressable flex min-h-[44px] items-center rounded-xl px-3.5 text-base font-medium text-muted-foreground transition-colors active:bg-surface-3 hover:bg-surface-2 hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 border-t border-border pt-3 sm:hidden">
            <DriverOnboardingLink
              variant="primary"
              className="min-h-[48px] w-full"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </header>
  );
}
