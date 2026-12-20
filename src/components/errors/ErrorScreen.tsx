import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/icons/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorGraphic, type ErrorVariant } from "@/components/errors/ErrorGraphic";
import { cn } from "@/lib/utils";

interface ErrorScreenProps {
  variant: ErrorVariant;
  title: string;
  text: ReactNode;
  /** Extra things under the text: a chip, the buttons, a help line. */
  children?: ReactNode;
}

// Full-page layout shared by 404, 500 and 403: logo on top, big number, message, buttons.
export function ErrorScreen({ variant, title, text, children }: ErrorScreenProps) {
  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark className="h-7 w-7" />
          <span className="font-heading text-xl font-semibold tracking-tight">Mindrel</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-20">
        <div className="w-full max-w-[560px]">
          <ErrorGraphic variant={variant} />
          <h1 className="font-heading mt-7 text-[30px] leading-tight font-semibold tracking-tight text-balance">
            {title}
          </h1>
          <p className="text-sub mt-3 max-w-[440px] leading-relaxed">{text}</p>
          {children}
        </div>
      </main>
    </div>
  );
}

const buttonClass = "rounded-[10px] text-[15px]";

export function ErrorActions({ children }: { children: ReactNode }) {
  return <div className="mt-7 flex flex-wrap gap-2.5">{children}</div>;
}

export function LinkButton({
  href,
  variant = "default",
  children,
}: {
  href: string;
  variant?: "default" | "outline";
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant, size: "lg" }), buttonClass)}>
      {children}
    </Link>
  );
}

export function ActionButton({
  variant = "default",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button variant={variant} size="lg" {...props} className={cn(buttonClass, props.className)} />
  );
}
