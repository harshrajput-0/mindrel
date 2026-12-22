"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/icons/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Wrap } from "@/components/public/Wrap";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import Link from "next/link";

// The landing page sections are "/#features" and "/#how-it-works" so the links also work from other pages.
const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  // Paid plans are a future idea. Bring the link back when there is a pricing section:
  // { label: "Pricing", href: "/#pricing" },
  { label: "Docs", href: "/docs" },
  { label: "FAQ", href: "/faq" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="border-border bg-background/80 supports-backdrop-filter:bg-background/60 sticky top-0 z-40 w-full border-b backdrop-blur-sm">
      <Wrap className="flex h-19.5 items-center justify-between">
        <Link href="/" aria-label="Mindrel home">
          <Logo textClassName="text-lg" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "text-muted-foreground hover:text-foreground text-[14.5px] transition-colors",
                pathname === link.href && "text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />
          <Button variant="ghost" className="h-10.5 px-5 text-[14.5px]" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <Button className="h-10.5 px-5 text-[14.5px]" asChild>
            <Link href="/register">Get Started</Link>
          </Button>
        </div>

        {/* Mobile trigger */}
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>

            <SheetContent side="right">
              <div className="flex flex-col gap-1 px-4 pt-14">
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.href}>
                    <Link
                      href={link.href}
                      className="text-foreground hover:bg-accent rounded-md px-3 py-2 text-sm"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}

                <div className="bg-border my-2 h-px" />

                <SheetClose asChild>
                  <Button variant="outline" asChild>
                    <Link href="/login">Log in</Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button asChild>
                    <Link href="/register">Get Started</Link>
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Wrap>
    </header>
  );
}
