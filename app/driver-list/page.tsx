import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { DRIVER_ONBOARDING_DESTINATION } from "@/lib/prixpack-config";

export const metadata: Metadata = {
  title: "Join the Driver List",
  description:
    "Prelaunch driver onboarding destination for PrixPack by PrixTrip.",
  openGraph: {
    title: "Join the Driver List | PrixPack",
    description:
      "Prelaunch driver onboarding destination for PrixPack by PrixTrip.",
  },
};

/**
 * Configurable Driver Onboarding Route (`/driver-list`)
 *
 * TODO (Client Confirmation):
 * Mount the finalized PrixTrip driver onboarding form flow here, OR update
 * `DRIVER_ONBOARDING_DESTINATION` in `lib/prixpack-config.ts` to point directly
 * to the external PrixTrip onboarding URL once confirmed.
 */
export default function DriverListPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border bg-background/85 pt-[env(safe-area-inset-top,0px)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal-bright"
          >
            <BrandMark />
            <span className="font-display text-lg font-semibold tracking-[-0.02em]">
              PrixPack
            </span>
          </Link>

          <Link
            href="/"
            className="pp-pressable inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface-2 px-4 text-xs font-medium text-foreground hover:border-signal-bright/40 hover:bg-surface-3"
          >
            Back to overview
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center pt-10 pb-[calc(3rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto w-full max-w-3xl rounded-2xl border border-border bg-surface-1 p-6 sm:p-10">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-signal-bright/30 bg-surface-2 px-3 py-1">
            <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
            <span className="text-xs font-medium text-foreground">
              Coming soon - not live yet
            </span>
          </div>

          <h1 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
            Driver onboarding{" "}
            <span className="text-signal-bright">destination</span>
          </h1>

          <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-muted-foreground">
            {DRIVER_ONBOARDING_DESTINATION.statusNote}
          </p>

          <div className="mt-6 rounded-xl border border-dashed border-signal-bright/25 bg-surface-2/80 p-4 sm:p-5">
            <p className="font-mono text-xs text-signal-bright">
              lib/prixpack-config.ts → DRIVER_ONBOARDING_DESTINATION
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Once the exact PrixTrip onboarding URL or embedded driver form flow
              is confirmed, every &ldquo;Join the driver list&rdquo; CTA on the
              prelaunch page updates from one configuration constant.
            </p>
          </div>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/"
              className="pp-pressable inline-flex min-h-[48px] items-center justify-center rounded-full bg-signal px-6 text-sm font-semibold text-primary-foreground hover:bg-signal-bright"
            >
              Return to PrixPack
            </Link>
            <span className="text-xs text-muted-foreground">
              From the team behind PrixTrip, the free trucker app.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
