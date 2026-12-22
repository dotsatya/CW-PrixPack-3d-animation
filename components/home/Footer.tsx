import Link from "next/link";
import { NAV_LINKS } from "@/lib/prixpack-config";
import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="pp-lazy-section bg-background">
    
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
            From the team behind PrixTrip, the free trucker app.
            <span className="block">Coming soon – not live yet.</span>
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
        </nav>
      </div>
    </footer>
  );
}
