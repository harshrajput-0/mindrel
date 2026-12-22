import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { AuthPitchProvider } from "@/components/auth/AuthPitchContext";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

// Two halves: the brand panel (large screens only) and the form.
// Used by the (auth) layout and by pages outside it, like unauthorized.tsx.
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <AuthPitchProvider>
      <div className="bg-background flex min-h-screen">
        <AuthBrandPanel />

        <div className="relative flex flex-1 items-center justify-center px-6 py-10 sm:px-8">
          <ThemeToggle className="absolute top-5 right-5" />
          <div className="w-full max-w-95">{children}</div>
        </div>
      </div>
    </AuthPitchProvider>
  );
}
