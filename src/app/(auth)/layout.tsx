import { LogoMark } from "@/components/icons/Logo";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-900">
      {/* Brand panel — desktop only. Deliberately fixed-dark (not tied to the
          light/dark theme token) so it stays exactly as designed no matter
          which theme is active — this side is intentionally untouched. */}
      <div className="relative hidden w-1/2 shrink-0 flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-zinc-50 lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -left-8 h-72 w-72 rounded-full bg-white/5"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-white/5"
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <LogoMark className="h-7 w-7" />
          <span className="font-heading text-xl font-semibold tracking-tight">
            Mindrel
          </span>
        </div>

        <div className="max-w-md">
          <p className="text-3xl leading-snug font-semibold text-balance">
            Everything you need, in one calm place.
          </p>
          <p className="mt-4 text-base text-zinc-400">
            Mindrel keeps your work organized so you can focus on what matters.
          </p>
        </div>

        <p className="text-sm text-zinc-500">
          © <CopyrightYear /> Mindrel
        </p>
      </div>

      {/* Form side — now follows the shared light/dark theme (bg-background)
          instead of a hardcoded light gray, so it matches the card and the
          rest of the app. A faint divider keeps it visually separate from
          the always-dark brand panel once both sides are dark. */}
      <div className="relative flex w-full flex-1 items-center justify-center border-black/5 bg-background p-6 sm:p-8 lg:w-1/2 lg:border-l dark:border-white/10">
        <ThemeToggle className="absolute top-5 right-5" />
        {children}
      </div>
    </div>
  );
}