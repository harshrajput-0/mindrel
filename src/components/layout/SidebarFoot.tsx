"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  // Sparkles,
  Settings,
  LogOut,
  User2,
  Moon,
  Sun,
  CircleHelp,
} from "lucide-react";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useSettings } from "@/hooks/useSettings";
import { SettingsDialog } from "@/components/settings/SettingsDialog";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { accountCopy } from "@/lib/data";

// One row style shared by every item in the popover (Upgrade plan, Settings,
// Dark/Light mode, Help & FAQ, Log out) — see the reference screenshot this
// was redesigned from.
const menuRow =
  "hover:bg-accent flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground";

export const SidebarFoot = () => {
  const settings = useSettings();
  const { data: session } = useSession();
  const router = useRouter();
  const email = session?.user.email ?? accountCopy.signedInAs;

  function handleLogout() {
    void signOut({ fetchOptions: { onSuccess: () => router.push("/login") } });
  }

  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <Popover>
            <PopoverTrigger asChild>
              <SidebarMenuButton>
                <Avatar size="sm">
                  {settings.avatarUrl && (
                    <AvatarImage src={settings.avatarUrl} alt={settings.name} />
                  )}
                  <AvatarFallback>
                    <User2 className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <span className="truncate group-data-[collapsible=icon]:hidden">
                  {settings.name}
                </span>
              </SidebarMenuButton>
            </PopoverTrigger>

            <PopoverContent align="start" side="top" className="w-64 p-1.5">
              <div className="px-2.5 pt-1.5 pb-1.5">
                <p className="truncate text-[13.5px] font-semibold">{settings.name}</p>
                <p className="text-sub truncate text-[12px]">{email}</p>
              </div>
              <div className="bg-border my-0 h-px" />

              {/* <button type="button" className={menuRow}>
                <Sparkles className="h-4 w-4" />
                Upgrade plan
              </button> */}
              <button type="button" onClick={() => settings.setOpen(true)} className={menuRow}>
                <Settings className="h-4 w-4" />
                Settings
              </button>

              <div className="bg-border my-0.5 h-px" />

              <button
                type="button"
                onClick={settings.toggleTheme}
                className={`${menuRow} max-md:hidden`}
              >
                {settings.theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                {settings.theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
              <Link href="/faq" className={menuRow}>
                <CircleHelp className="h-4 w-4" />
                Help &amp; FAQ
              </Link>

              <div className="bg-border my-0.5 h-px" />

              <button
                type="button"
                onClick={handleLogout}
                className={`${menuRow} text-destructive`}
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </PopoverContent>
          </Popover>
        </SidebarMenuItem>
      </SidebarMenu>

      <SettingsDialog settings={settings} />
    </SidebarFooter>
  );
};
