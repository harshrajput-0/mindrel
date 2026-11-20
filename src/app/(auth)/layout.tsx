import { LogoMark } from "@/components/icons/Logo";
import { CopyrightYear } from "@/components/layout/CopyrightYear";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-900">
      {/* Brand panel — desktop only. Deliberately fixed-dark (not tied to the
          light/dark theme token) and a shade darker than the form side, so
          the two sides stay visually distinct whichever theme is active. */}
      <div className="relative hidden w-1/2 shrink-0 flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-zinc-50 lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/5"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-white/5"
        />

        <div className="flex items-center gap-2.5">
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

      {/* Form side — a lighter fixed-dark than the brand panel, also
          independent of the light/dark theme toggle. */}
      <div className="flex w-full flex-1 items-center justify-center bg-zinc-900 p-6 sm:p-8 lg:w-1/2">
        {children}
      </div>
    </div>
  );
}