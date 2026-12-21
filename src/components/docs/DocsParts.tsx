import { docsNumber } from "@/lib/data/docs";
import { cn } from "@/lib/utils";
import { Rich } from "./Rich";

export function PageHead({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead: string;
}) {
  return (
    <header className="mb-12">
      <p className="text-signal mb-3 text-[13px] font-semibold tracking-[0.08em] uppercase">
        {eyebrow}
      </p>
      <h1 className="font-heading text-[clamp(2rem,3vw,2.9rem)] leading-tight font-semibold">
        {title}
      </h1>
      <p className="text-muted-foreground mt-4 max-w-[68ch] text-[17px] leading-relaxed">
        <Rich text={lead} />
      </p>
    </header>
  );
}

/** Section heading. Give it the sidebar id and it shows its number (3.1) and is a link target. */
export function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  const num = id ? docsNumber(id) : "";
  return (
    <h2 id={id} className="font-heading mt-14 mb-4 scroll-mt-28 text-2xl font-semibold first:mt-0">
      {num && <span className="text-signal mr-3 font-mono text-[0.6em] font-semibold">{num}</span>}
      {children}
    </h2>
  );
}

export function Panel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("border-border bg-card rounded-2xl border p-6 shadow-sm", className)}
      {...props}
    />
  );
}

export function Pill({ children, accent }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-pill border px-2.5 py-0.5 text-[12px] whitespace-nowrap",
        accent
          ? "border-signal bg-signal-soft text-signal font-medium"
          : "border-border text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

/** Numbered steps joined by arrows (the chat router, a live call) */
export function Flow({ steps }: { steps: string[][] }) {
  return (
    <ol className="grid gap-4 lg:grid-cols-3">
      {steps.map(([title, body], i) => (
        <Panel key={title} className="relative">
          <span className="bg-signal-soft text-signal mb-3 flex size-7 items-center justify-center rounded-full text-[13px] font-semibold">
            {i + 1}
          </span>
          <div className="mb-1.5 font-semibold">{title}</div>
          <p className="text-muted-foreground text-[14.5px] leading-relaxed">
            <Rich text={body} />
          </p>
        </Panel>
      ))}
    </ol>
  );
}

export function DataTable({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="border-border bg-card overflow-x-auto rounded-2xl border shadow-sm">
      <table className="w-full min-w-160 border-collapse text-left text-[14.5px]">
        <thead>
          <tr className="border-border bg-muted/50 border-b">
            {head.map((h) => (
              <th
                key={h}
                className="text-muted-foreground px-5 py-3.5 text-[12px] font-semibold tracking-wide whitespace-nowrap uppercase"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:border-border [&_td]:border-b [&_td]:px-5 [&_td]:py-4 [&_td]:align-top [&_tr:last-child_td]:border-b-0">
          {children}
        </tbody>
      </table>
    </div>
  );
}
