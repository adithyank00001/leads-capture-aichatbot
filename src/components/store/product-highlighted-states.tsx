import { MapPin } from "lucide-react";

/** Prominent state-coverage callout rendered for products that highlight specific states. */
export function ProductHighlightedStates({
  label = "States Included",
  states,
  className = "",
}: {
  label?: string;
  states: string[];
  className?: string;
}) {
  if (states.length === 0) return null;

  return (
    <div
      className={`rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 px-3.5 py-3 shadow-xs ${className}`}
      role="region"
      aria-label={label}
    >
      <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900">
        <MapPin className="size-3.5 shrink-0 text-amber-600" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {states.map((state) => (
          <span
            key={state}
            className="inline-flex items-center rounded-lg border border-amber-400/80 bg-amber-300/90 px-2.5 py-1 text-xs sm:text-sm font-extrabold tracking-tight text-slate-950 shadow-2xs"
          >
            {state}
          </span>
        ))}
      </div>
    </div>
  );
}
