"use client";

import { useRouter } from "next/navigation";
import { Sparkles, Settings, LogOut, User2 } from "lucide-react";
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
import { signOut } from "@/lib/auth/auth-client";

export const SidebarFoot = () => {
  const settings = useSettings();
  const router = useRouter();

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

            <PopoverContent align="start" side="top" className="w-56 p-1">
              <button className="hover:bg-accent flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
                <Sparkles className="h-4 w-4" />
                Upgrade plan
              </button>
              <button
                onClick={() => settings.setOpen(true)}
                className="hover:bg-accent flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm"
              >
                <Settings className="h-4 w-4" />
                Settings
              </button>
              <div className="bg-border my-1 h-px" />
              <button
                onClick={handleLogout}
                className="hover:bg-accent flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-red-500"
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
