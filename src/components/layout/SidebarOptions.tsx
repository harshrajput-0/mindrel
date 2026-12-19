"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Plus, ChevronRight } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useTRPC } from "@/trpc/client";
import { ChatRow } from "./ChatRow";

export const SidebarOptions = () => {
  const trpc = useTRPC();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const { data } = useQuery(trpc.chat.list.queryOptions());

  const pinned = data?.pinned ?? [];
  const recent = data?.recent ?? [];
  const activeId = pathname.startsWith("/chat/") ? pathname.split("/")[2] : null;

  return (
    <>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="New chat">
              {/* prefetch off: /chat redirects to a NEW uuid each time */}
              <Link href="/chat" prefetch={false} onClick={() => isMobile && setOpenMobile(false)}>
                <Plus />
                <span>New Chat</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      {pinned.length > 0 && <ChatGroup label="Pinned" chats={pinned} activeId={activeId} />}
      <ChatGroup label="Recent Chats" chats={recent} activeId={activeId} empty="No chats yet" />
    </>
  );
};

function ChatGroup({
  label,
  chats,
  activeId,
  empty,
}: {
  label: string;
  chats: { id: string; title: string; pinned: boolean }[];
  activeId: string | null;
  empty?: string;
}) {
  return (
    // Hidden when the sidebar is collapsed to icons (same as before)
    <Collapsible defaultOpen className="group/collapsible group-data-[collapsible=icon]:hidden">
      <SidebarGroup>
        <SidebarGroupLabel asChild>
          <CollapsibleTrigger>
            {label}
            <ChevronRight className="ml-1 h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
          </CollapsibleTrigger>
        </SidebarGroupLabel>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              {chats.length === 0 && empty && (
                <p className="text-muted-foreground px-2 py-1.5 text-xs">{empty}</p>
              )}
              {chats.map((chat) => (
                <ChatRow key={chat.id} chat={chat} active={chat.id === activeId} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}
