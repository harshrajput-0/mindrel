import { Check } from "lucide-react";
import {
  docsNumber,
  guideDemoCopy,
  guideHead,
  guideLimits,
  guideSections,
  type GuideBlock,
  type GuideDemo,
} from "@/lib/data/docs";
import { cn } from "@/lib/utils";
import { Rich } from "./Rich";
import { accentSwatches } from "@/lib/data";
import { THEMES } from "@/themes";
import { FONTS } from "@/themes/fonts";
import { Panel, PageHead } from "./DocsParts";

function Demo({ kind }: { kind: GuideDemo }) {
  const c = guideDemoCopy;
  const cap = "text-muted-foreground mb-4 text-[12px] font-semibold tracking-wide uppercase";
  switch (kind) {
    case "start":
      return (
        <Panel>
          <p className={cap}>Example</p>
          <div className="flex flex-col gap-3">
            {c.start.map((s) => {
              const [cmd, text] = s.split("|");
              return (
                <div
                  key={cmd}
                  className="border-border bg-background flex items-center gap-3 rounded-xl border px-4 py-3 text-[14.5px]"
                >
                  <span className="bg-signal-soft text-signal rounded-md px-2 py-0.5 font-mono text-[13px]">
                    {cmd}
                  </span>
                  <span className="text-muted-foreground truncate">{text}</span>
                </div>
              );
            })}
          </div>
        </Panel>
      );
    case "reply":
      return (
        <Panel>
          <p className={cap}>Reply anatomy</p>
          <div className="mb-4 flex gap-2 text-[12px]">
            <span className="border-border text-muted-foreground rounded-pill border px-2.5 py-0.5">
              Model name
            </span>
            <span className="border-border text-muted-foreground rounded-pill border px-2.5 py-0.5">
              Thought for 4s
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            {["92%", "84%", "60%"].map((w) => (
              <div key={w} className="bg-muted h-3 rounded" style={{ width: w }} />
            ))}
          </div>
          <div className="text-muted-foreground mt-5 flex items-center gap-2 text-[12.5px]">
            Sources
            {["site one", "site two"].map((s) => (
              <span key={s} className="border-border rounded-pill border px-2.5 py-0.5">
                {s}
              </span>
            ))}
          </div>
        </Panel>
      );
    case "build":
      return (
        <Panel>
          <p className={cap}>Example build</p>
          <div className="mb-3 text-[14px] font-semibold">Plan: Habit tracker</div>
          <ul className="flex flex-col gap-1.5">
            {c.plan.map((f, i) => (
              <li
                key={f}
                className={cn(
                  "flex items-center gap-3 font-mono text-[13.5px]",
                  i > 4 && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-4.5 items-center justify-center rounded-full border",
                    i < 5 ? "bg-signal border-signal text-signal-foreground" : "border-border",
                  )}
                >
                  {i < 5 && <Check className="size-3" strokeWidth={3} />}
                </span>
                {f}
              </li>
            ))}
          </ul>
          <div className="border-border mt-5 flex gap-2 border-t pt-4 text-[12.5px]">
            <span className="bg-muted rounded-md px-2.5 py-1">Preview</span>
            <span className="text-muted-foreground rounded-md px-2.5 py-1">Code</span>
            <span className="text-muted-foreground ml-auto py-1">Download .zip</span>
          </div>
        </Panel>
      );
    case "research":
      return (
        <Panel>
          <p className={cap}>Example results</p>
          <ul className="divide-border divide-y">
            {c.results.map(([t, m]) => (
              <li key={t} className="py-3">
                <div className="text-[14.5px] font-medium">{t}</div>
                <div className="text-muted-foreground mt-0.5 text-[12.5px]">{m}</div>
              </li>
            ))}
          </ul>
        </Panel>
      );
    case "voice":
      return (
        <Panel className="flex flex-col items-center gap-5 py-8">
          <p className={cn(cap, "mb-0 self-start")}>Live voice</p>
          <div className="relative flex size-28 items-center justify-center">
            <span className="lp-ring border-signal absolute inset-0 rounded-full border-2" />
            <span className="lp-orb size-18 rounded-full" />
          </div>
          <div className="flex gap-2">
            {["Listening", "Thinking", "Speaking"].map((s) => (
              <span
                key={s}
                className="border-border text-muted-foreground rounded-pill border px-3 py-1 text-[12px]"
              >
                {s}
              </span>
            ))}
          </div>
        </Panel>
      );
    case "files":
      return (
        <Panel>
          <p className={cap}>Example attachments</p>
          <ul className="flex flex-col gap-2.5">
            {c.files.map(([ext, name, st]) => (
              <li
                key={name}
                className="border-border flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[14px]"
              >
                <span className="bg-muted rounded-md px-2 py-0.5 font-mono text-[11px]">{ext}</span>
                {name}
                <span
                  className={cn(
                    "ml-auto text-[12.5px]",
                    st === "Ready"
                      ? "text-signal"
                      : st === "Failed"
                        ? "text-destructive"
                        : "text-muted-foreground",
                  )}
                >
                  {st}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      );
    case "settings":
      return <SettingsDemo />;
  }
}

// A small picture of Settings > Appearance, built from the real theme and font lists
function SettingsDemo() {
  const label = "text-muted-foreground mb-1.5 text-[11.5px]";
  const chip = "border-border rounded-lg border px-2 py-1.5 text-center text-[12px]";
  const picked = "bg-secondary border-foreground/30 font-medium";
  return (
    <Panel className="overflow-hidden p-0">
      <p className="border-border border-b px-4 py-3 text-sm font-medium">Settings</p>
      <div className="flex">
        <div className="border-border flex w-28 shrink-0 flex-col gap-1 border-r p-2 text-[12px]">
          {guideDemoCopy.settingsTabs.map((t) => (
            <span
              key={t}
              className={cn(
                "rounded-md px-2 py-1.5",
                t === "Appearance" ? "bg-accent font-medium" : "text-muted-foreground",
              )}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-3">
          <div>
            <p className={label}>Mode</p>
            <div className="grid grid-cols-2 gap-1.5">
              <span className={cn(chip, picked)}>Light</span>
              <span className={chip}>Dark</span>
            </div>
          </div>
          <div>
            <p className={label}>Color theme</p>
            <div className="grid grid-cols-3 gap-1.5">
              {THEMES.map((t, i) => (
                // data-theme gives each swatch that theme's own colours
                <span
                  key={t.id}
                  data-theme={t.id}
                  className={cn(
                    chip,
                    "bg-background text-foreground",
                    i === 0 && "border-foreground",
                  )}
                >
                  <span className="bg-primary mx-auto mb-1 block size-3 rounded-full" />
                  <span className="block truncate text-[10.5px]">{t.name}</span>
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className={label}>Font</p>
            <div className="grid grid-cols-2 gap-1.5">
              {FONTS.map((f, i) => (
                <span
                  key={f.id}
                  className={cn(chip, i === 0 && picked)}
                  style={{ fontFamily: f.family }}
                >
                  {f.name}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className={label}>Message spacing</p>
            <div className="grid grid-cols-2 gap-1.5">
              <span className={cn(chip, picked)}>Comfortable</span>
              <span className={chip}>Compact</span>
            </div>
          </div>
          <div>
            <p className={label}>Accent color</p>
            <div className="flex gap-2">
              {accentSwatches.map((color, i) => (
                <span
                  key={color}
                  className={cn(
                    "size-5 rounded-full border-2",
                    i === 1 ? "border-foreground" : "border-transparent",
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <p className="text-muted-foreground text-[11.5px]">
            Voice and read aloud settings follow.
          </p>
        </div>
      </div>
    </Panel>
  );
}

function Block({ block }: { block: GuideBlock }) {
  return (
    <div id={block.id} className="scroll-mt-28">
      {block.title && (
        <h3 className="font-heading mb-3 text-xl font-semibold">
          <Rich text={block.title} />
        </h3>
      )}
      <p className="text-muted-foreground max-w-[68ch] text-[16.5px] leading-relaxed">
        <Rich text={block.lead} />
      </p>
      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-8 xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <ul className="flex flex-col gap-4">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-4 text-[15.5px] leading-relaxed">
              <span className="text-signal w-6 shrink-0 font-mono text-[13px] font-semibold">
                {block.list === "steps" ? String(i + 1).padStart(2, "0") : "•"}
              </span>
              <span className="text-muted-foreground">
                <Rich text={item} />
              </span>
            </li>
          ))}
        </ul>
        {block.demo && <Demo kind={block.demo} />}
      </div>
    </div>
  );
}

export function GuidePage() {
  return (
    <div>
      <PageHead {...guideHead} />
      <div className="flex flex-col gap-20">
        {guideSections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-28">
            <h2 className="font-heading text-[clamp(1.5rem,2vw,2rem)] font-semibold">
              <span className="text-signal mr-3 font-mono text-[0.55em] font-semibold">
                {docsNumber(s.id)}
              </span>
              {s.title}
            </h2>
            {s.lead && (
              <p className="text-muted-foreground mt-3 max-w-[68ch] text-[16.5px] leading-relaxed">
                <Rich text={s.lead} />
              </p>
            )}
            <div className={cn("flex flex-col gap-14", s.lead ? "mt-9" : "mt-3")}>
              {s.blocks.map((b, i) => (
                <Block key={b.id ?? i} block={b} />
              ))}
            </div>
          </section>
        ))}

        <section id={guideLimits.id} className="scroll-mt-28">
          <h2 className="font-heading text-[clamp(1.5rem,2vw,2rem)] font-semibold">
            <span className="text-signal mr-3 font-mono text-[0.55em] font-semibold">
              {docsNumber(guideLimits.id)}
            </span>
            {guideLimits.title}
          </h2>
          <p className="text-muted-foreground mt-3 max-w-[68ch] text-[16.5px] leading-relaxed">
            {guideLimits.lead}
          </p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {guideLimits.cards.map((c) => (
              <Panel key={c.title}>
                <h3 className="font-heading mb-1.5 text-lg font-semibold">{c.title}</h3>
                <p className="text-muted-foreground text-[15px] leading-relaxed">{c.body}</p>
              </Panel>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
