import Image from "next/image";
import { MapPin, Route, Timer } from "@/components/Icons";
import driverCorridorPhoto from "@/public/images/driver-corridor.jpg";

interface JoinDriverGraphicProps {
  step?: "profile" | "routes";
}

/**
 * Step-aware photographic & animated graphic for `/join-driver-list`.
 * Uses the `driver-corridor.jpg` truck-stop image with clean framing corners
 * and a sleek bottom HUD overlay (no curve blocking the truck).
 */
export function JoinDriverGraphic({
  step = "profile",
}: JoinDriverGraphicProps) {
  const isRoutes = step === "routes";

  return (
    <div className="mt-6 space-y-3.5 sm:mt-8">
      {/* Clean Photographic Truck-Stop Card */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-1">
        <div className="relative aspect-[16/9] w-full hidden lg:block">
          <Image
            src={driverCorridorPhoto}
            alt="Black semi-truck parked at a night highway truck stop bay"
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover object-[50%_58%] opacity-90 transition-transform duration-700"
          />

          {/* Subtle vignette keeping the truck completely clear */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080A09]/92 via-transparent to-[#080A09]/30"
          />

          {/* Crisp minimalist HUD framing corners */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3"
          >
            <span className="absolute top-0 left-0 h-3.5 w-3.5 rounded-tl-md border-t border-l border-signal/55" />
            <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-tr-md border-t border-r border-signal/55" />
            <span className="absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl-md border-b border-l border-signal/55" />
            <span className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-br-md border-r border-b border-signal/55" />
          </div>

          {/* Top-left pulsing status pill */}
          <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#080A09]/75 px-3 py-1 backdrop-blur-md">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="pp-live-ring absolute inline-flex size-full rounded-full bg-signal-bright" />
              <span className="relative inline-flex size-2 rounded-full bg-signal" />
            </span>
            <span className="text-[11px] font-medium text-[#E4EAE6]">
              {isRoutes ? "Route matching ready" : "Driver profile"}
            </span>
          </div>
        </div>
      </div>

      {/* Compact Value Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-border bg-surface-1/80 p-3">
          <Route className="size-4 text-signal" aria-hidden="true" />
          <p className="mt-2 font-display text-xs font-semibold text-foreground">
            On-route
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
            Zero detours
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-1/80 p-3">
          <Timer className="size-4 text-signal" aria-hidden="true" />
          <p className="mt-2 font-display text-xs font-semibold text-foreground">
            After-hours
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
            Night lanes
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-1/80 p-3">
          <MapPin className="size-4 text-signal" aria-hidden="true" />
          <p className="mt-2 font-display text-xs font-semibold text-foreground">
            Truck stops
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
            Quick handoff
          </p>
        </div>
      </div>
    </div>
  );
}
