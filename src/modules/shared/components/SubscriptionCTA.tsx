import Link from "next/link";
import { Crown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Conversion-focused subscription banner. Shown to anonymous & free users
 * between content rails on the home page.
 */
export function SubscriptionCTA() {
  const features = [
    "Unlimited access to premium catalog",
    "HD streaming on any device",
    "New releases every month",
    "Cancel anytime — no commitment",
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-accent/20 via-bg-secondary to-bg-secondary border border-accent/30 p-8 md:p-12">
      {/* Decorative crown background */}
      <Crown
        size={240}
        className="absolute -right-12 -top-12 text-accent/10 rotate-12"
        strokeWidth={1}
      />

      <div className="relative max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-semibold uppercase tracking-wider mb-4">
          <Crown size={12} />
          Premium
        </div>

        <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-3 leading-tight">
          Unlock the entire library
        </h2>
        <p className="text-text-secondary text-base md:text-lg mb-6 leading-relaxed">
          Stream every classic and original — without limits, ads, or compromises.
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-7">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-text-secondary text-sm">
              <Check size={16} className="text-accent shrink-0 mt-0.5" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-4">
          <Button asChild size="lg">
            <Link href="/purchases">
              <Crown size={16} />
              Subscribe — From $9.99/mo
            </Link>
          </Button>
          <p className="text-text-muted text-sm">
            Annual plan saves 17% · 7-day money-back guarantee
          </p>
        </div>
      </div>
    </div>
  );
}
