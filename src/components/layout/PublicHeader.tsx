"use client"

import { useState } from "react"
import { Menu } from "lucide-react"
import { Logo } from "@/components/icons/Logo"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetClose,
} from "@/components/ui/sheet"
import { ThemeToggle } from "./ThemeToggle"
import Link from "next/link"

const navLinks = [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Docs", href: "/docs" },
]

export function PublicHeader() {
    const [open, setOpen] = useState(false)

    return (
        <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 py-8 sm:px-6">
                <Link href="/" aria-label="Mindrel home">
                    <Logo />
                </Link>

                {/* Desktop nav */}
                <nav className="hidden items-center gap-6 md:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Desktop actions */}
                <div className="hidden items-center gap-2 md:flex">
                    <ThemeToggle />
                    <Button variant="ghost" asChild>
                        <Link href="/login">Log in</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/signup">Get Started</Link>
                    </Button>
                </div>

                {/* Mobile trigger */}
                <div className="flex items-center gap-1 md:hidden">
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
                                            className="rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent"
                                        >
                                            {link.label}
                                        </Link>
                                    </SheetClose>
                                ))}

                                <div className="my-2 h-px bg-border" />

                                <SheetClose asChild>
                                    <Button variant="outline" asChild>
                                        <Link href="/login">Log in</Link>
                                    </Button>
                                </SheetClose>
                                <SheetClose asChild>
                                    <Button asChild>
                                        <Link href="/signup">Get Started</Link>
                                    </Button>
                                </SheetClose>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    )
}