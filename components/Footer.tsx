import Link from "next/link";
import { NAV_LINKS } from "@/lib/prixpack-config";
import { BrandMark } from "@/components/BrandMark";
import { DriverOnboardingLink } from "@/components/DriverOnboardingLink";
import { Reveal } from "@/components/Reveal";

export function Footer() {
  return (
    <footer className="bg-background">
      {/* Stronger Closing CTA inspired by Design 1 */}
      <div className="border-b border-border">
        <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <Reveal
            y={12}
            duration={0.44}
            className="flex flex-col items-stretch justify-between gap-6 rounded-2xl border border-signal-bright/25 bg-[#0D1611] p-6 sm:flex-row sm:items-center sm:p-8 lg:p-10"
          >
            <div className="max-w-xl">
              <h2 className="font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem] lg:text-[2.25rem]">
                Be among the first to drive with PrixPack.
              </h2>
              <p className="mt-2.5 text-base leading-[1.6] text-[#C5D0C9]">
                Join the driver list and stay informed as we prepare to launch.
              </p>
            </div>
            <DriverOnboardingLink
              variant="primary"
              className="min-h-[48px] w-full shrink-0 sm:w-auto"
            />
          </Reveal>
        </div>
      </div>

      {/* Footer branding, PrixTrip association & verified navigation */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-10 lg:px-12">
        <div className="flex flex-col gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[40px] w-fit items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            <BrandMark />
            <div className="flex flex-col leading-none">
              <span className="font-display text-base font-semibold tracking-[-0.02em] text-foreground">
                PrixPack
              </span>
              <span className="mt-1 font-mono text-[9.5px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                By PrixTrip
              </span>
            </div>
          </Link>
          <p className="text-xs leading-relaxed text-muted-foreground">
            From the team behind PrixTrip, the free trucker app. Coming soon – not live yet.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-6"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/driver-list"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-signal-secondary transition-colors hover:text-signal-bright"
          >
            Driver list
          </Link>
        </nav>
      </div>
    </footer>
  );
}
