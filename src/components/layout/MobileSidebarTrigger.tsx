"use client";

import { Menu } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Hamburger-style trigger, shown only below the md breakpoint.
 * Uses the same toggleSidebar() as the desktop SidebarTrigger, so on
 * mobile it opens/closes the Sheet; it just looks like a bars icon
 * instead of the panel icon shadcn's SidebarTrigger hardcodes.
 */
export function MobileSidebarTrigger({ className }: { className?: string }) {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={cn("md:hidden", className)}
      onClick={toggleSidebar}
      aria-label="Open menu"
    >
      <Menu className="h-5 w-5" />
    </Button>
  );
}
