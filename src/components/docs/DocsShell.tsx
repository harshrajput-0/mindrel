"use client";

import { ChevronDown } from "lucide-react";
import { docsNav } from "@/lib/data/docs";
import { goToDocs, useDocsPage } from "@/hooks/useDocsPage";
import { Wrap } from "@/components/public/Wrap";
import { cn } from "@/lib/utils";
import { GuidePage } from "./GuidePage";
import { ModelsPage, RoutersPage } from "./ReferencePages";

/** A link that changes the docs without reloading, but still works in a new tab */
function NavLink({
  id,
  className,
  current,
  children,
}: {
  id: string;
  className: string;
  current: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={`#${id}`}
      aria-current={current ? "location" : undefined}
      onClick={(e) => {
        e.preventDefault();
        goToDocs(id);
      }}
      className={className}
    >
      {children}
    </a>
  );
}

/** Sidebar on the left, one docs page at a time on the right. */
export function DocsShell() {
  const { page, active } = useDocsPage();

  return (
    <Wrap className="py-10 lg:py-14">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-16">
        <aside
          aria-label="Docs navigation"
          className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto lg:pr-2"
        >
          <div className="font-heading mb-6 text-lg font-semibold">
            Mindrel{" "}
            <span className="bg-signal-soft text-signal ml-1 rounded-md px-2 py-0.5 text-[12px] font-medium">
              Docs
            </span>
          </div>

          <select
            aria-label="Choose page"
            value={
              docsNav.some((p) => p.id === page && p.sections.some((s) => s.id === active))
                ? active
                : page
            }
            onChange={(e) => goToDocs(e.target.value)}
            className="border-border bg-background h-11 w-full rounded-xl border px-3 text-[15px] lg:hidden"
          >
            {docsNav.map((p, pi) => (
              <optgroup key={p.id} label={`${pi + 1}. ${p.label}`}>
                <option value={p.id}>{p.label} overview</option>
                {p.sections.map((s, si) => (
                  <option key={s.id} value={s.id}>
                    {pi + 1}.{si + 1} {s.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <nav aria-label="Docs sections" className="hidden flex-col gap-1 lg:flex">
            {docsNav.map((p, pi) => {
              const open = page === p.id;
              return (
                <div key={p.id}>
                  <NavLink
                    id={p.id}
                    current={open}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-2 py-2 text-[15px] font-semibold transition-colors",
                      open ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="text-signal w-4 font-mono text-[12.5px]">{pi + 1}</span>
                    {p.label}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "ml-auto size-4 transition-transform duration-200",
                        !open && "-rotate-90",
                      )}
                    />
                  </NavLink>

                  {/* Only the open page shows its sections: the grid row animates between 0fr and 1fr */}
                  <div
                    inert={!open}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-200 ease-out",
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <ul className="border-border ml-3.75 overflow-hidden border-l">
                      {p.sections.map((s, si) => {
                        const on = open && active === s.id;
                        return (
                          <li key={s.id} className="first:mt-1 last:mb-2">
                            <NavLink
                              id={s.id}
                              current={on}
                              className={cn(
                                "-ml-px flex items-baseline gap-3 border-l-2 py-1.5 pl-4 text-[14px] transition-colors",
                                on
                                  ? "border-signal text-foreground font-medium"
                                  : "text-muted-foreground hover:text-foreground border-transparent",
                              )}
                            >
                              <span
                                className={cn(
                                  "w-7 shrink-0 font-mono text-[11.5px]",
                                  on ? "text-signal" : "text-muted-foreground/60",
                                )}
                              >
                                {pi + 1}.{si + 1}
                              </span>
                              {s.label}
                            </NavLink>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0">
          {page === "guide" && <GuidePage />}
          {page === "routers" && <RoutersPage />}
          {page === "models" && <ModelsPage />}
        </main>
      </div>
    </Wrap>
  );
}
