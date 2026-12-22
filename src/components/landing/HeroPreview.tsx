import { Wrap } from "@/components/public/Wrap";
import { MODEL_OPTIONS } from "@/lib/models";
import { landingModelsLabel } from "@/lib/data";
import { RouteShowcase } from "./RouteShowcase";

/** Screens of the app under the hero, plus the list of real models. */
export function HeroPreview() {
  return (
    <section id="how-it-works" className="pt-16 pb-4 lg:pt-24">
      <Wrap>
        <RouteShowcase />

        <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <span className="text-muted-foreground mr-2 text-[13.5px]">{landingModelsLabel}:</span>
          {MODEL_OPTIONS.map((m) => (
            <span
              key={m.id}
              className="border-border text-muted-foreground rounded-pill border px-3 py-1 text-[13px]"
            >
              {m.label}
            </span>
          ))}
        </div>
      </Wrap>
    </section>
  );
}
