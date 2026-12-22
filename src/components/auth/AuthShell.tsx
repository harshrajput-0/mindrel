import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/icons/Logo";
import { cn } from "@/lib/utils";

interface AuthShellFooter {
  /** Leave empty for a link on its own, like "Back to log in". */
  prompt?: string;
  linkLabel: string;
  href: string;
}

interface AuthShellProps {
  title: string;
  subtitle?: ReactNode;
  /** Small icon in a rounded square above the title (used by the recovery screens). */
  icon?: ReactNode;
  /** "success" tints the icon square with the accent colour. */
  iconTone?: "default" | "success";
  /** The "New to Mindrel? Create an account" line under the form. */
  footer?: AuthShellFooter;
  children: ReactNode;
}

// The heading, subtitle and footer that every auth screen shares. It has no card around it.
export function AuthShell({
  title,
  subtitle,
  icon,
  iconTone = "default",
  footer,
  children,
}: AuthShellProps) {
  return (
    <div>
      {/* The side panel holds the logo on large screens, so this one is for small screens. */}
      <Link href="/" className="mb-9 flex w-fit items-center gap-2.5 lg:hidden">
        <LogoMark className="h-7 w-7" />
        <span className="font-heading text-xl font-semibold tracking-tight">Mindrel</span>
      </Link>

      {icon && (
        <div
          className={cn(
            "mb-5 flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border",
            iconTone === "success"
              ? "bg-signal/10 border-signal/30 text-signal"
              : "bg-panel border-border",
          )}
        >
          {icon}
        </div>
      )}

      <h1 className="font-heading text-[28px] leading-tight font-semibold tracking-tight">
        {title}
      </h1>
      {subtitle && <p className="text-sub mt-2 text-[15px]">{subtitle}</p>}

      <div className="mt-6">{children}</div>

      {footer && (
        <p className="text-sub mt-7 text-center text-sm">
          {footer.prompt && <>{footer.prompt} </>}
          <Link href={footer.href} className="text-foreground underline underline-offset-3">
            {footer.linkLabel}
          </Link>
        </p>
      )}
    </div>
  );
}

/** The "or" line between the main form and "Continue with Google". */
export function AuthDivider() {
  return (
    <div className="flex items-center gap-3">
      <div className="bg-border h-px flex-1" />
      <span className="text-sub text-[13px]">or</span>
      <div className="bg-border h-px flex-1" />
    </div>
  );
}
