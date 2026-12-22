"use client";

import { LogoMark } from "@/components/icons/Logo";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { TraceLines } from "@/components/auth/TraceLines";
import { useCurrentPitchKey } from "@/components/auth/AuthPitchContext";
import { authPitches } from "@/lib/data";

// Left side of the auth pages. Large screens only. It follows the light/dark theme.
export function AuthBrandPanel() {
  const pitch = authPitches[useCurrentPitchKey()];

  return (
    <aside className="bg-panel border-border relative hidden flex-1 flex-col overflow-hidden border-r p-11 lg:flex">
      <div className="relative z-10 flex items-center gap-2.5">
        <LogoMark className="h-7 w-7" />
        <span className="font-heading text-xl font-semibold tracking-tight">Mindrel</span>
      </div>

      {/* Sits in the bottom-right corner and is never taller than 44% of the panel,
          so it can't climb up behind the text. */}
      <TraceLines className="absolute right-[-3%] bottom-[-2%] h-[min(44%,380px)] w-auto" />

      <div className="relative z-10 mt-[clamp(36px,11vh,120px)] max-w-md">
        <h2 className="font-heading text-[34px] leading-[1.15] font-semibold tracking-tight text-balance">
          {pitch.title}
        </h2>
        <p className="text-sub mt-3.5 max-w-sm leading-relaxed">{pitch.text}</p>
      </div>

      <p className="text-sub relative z-10 mt-auto text-sm">
        © <CopyrightYear /> Mindrel
      </p>
    </aside>
  );
}
