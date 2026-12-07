import type { ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { LogoMark } from "@/components/icons/Logo";

interface AuthCardFooter {
  prompt: string;
  linkLabel: string;
  href: string;
}

interface AuthCardProps {
  title: string;
  subtitle: string;
  footer: AuthCardFooter;
  success: boolean;
  successTitle: string;
  successMessage: string;
  /** The form markup, rendered only while `success` is false. */
  children: ReactNode;
}

export function AuthCard({
  title,
  subtitle,
  footer,
  success,
  successTitle,
  successMessage,
  children,
}: AuthCardProps) {
  return (
    <div className="border-border bg-surface w-full max-w-sm rounded-2xl border p-9 shadow-sm sm:max-w-md sm:p-10">
      <div className="mb-7 flex flex-col items-center gap-3.5 text-center">
        <LogoMark className="text-foreground h-6.5 w-6.5" />
        <div>
          <h1 className="text-foreground mb-1 text-[19px] font-semibold">{title}</h1>
          <p className="text-sub text-[13.5px]">{subtitle}</p>
        </div>
      </div>

      {success ? (
        <div className="flex flex-col items-center gap-3.5 py-5 text-center">
          <div className="bg-primary flex h-9 w-9 items-center justify-center rounded-full">
            <Check className="text-primary-foreground h-4 w-4" strokeWidth={2.4} />
          </div>
          <div>
            <p className="text-foreground mb-1.5 font-semibold">{successTitle}</p>
            <p className="text-sub text-[13.5px]">{successMessage}</p>
          </div>
        </div>
      ) : (
        children
      )}

      <p className="text-sub mt-5 text-center text-[13px]">
        {footer.prompt}{" "}
        <Link href={footer.href} className="text-foreground underline underline-offset-2">
          {footer.linkLabel}
        </Link>
      </p>
    </div>
  );
}

/** "or" divider between the primary form and OAuth options. */
export function AuthDivider() {
  return (
    <div className="my-1 flex items-center gap-2.5">
      <div className="bg-border h-px flex-1" />
      <span className="text-sub text-xs">or</span>
      <div className="bg-border h-px flex-1" />
    </div>
  );
}
