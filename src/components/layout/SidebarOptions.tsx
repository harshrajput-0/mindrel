"use client"

import { Plus, ChevronRight } from "lucide-react"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ItemActionsMenu } from "./ItemMenu"

const pinnedChats = [
  { id: "p1", title: "Landing page copy" },
  { id: "p2", title: "Sangum API design" },
]

const recentChats = [
  { id: "r1", title: "Sidebar collapsible menu" },
  { id: "r2", title: "Auth flow refactor" },
  { id: "r3", title: "Postman test setup" },
]

function ChatGroup({
  label,
  chats,
}: {
  label: string
  chats: { id: string; title: string }[]
}) {
  return (
    // Hidden entirely when the sidebar is collapsed to icon-only — chat
    // rows have no icon of their own, so there's nothing sensible to show
    // for them in that state (same as ChatGPT's collapsed sidebar).
    <Collapsible
      defaultOpen
      className="group/collapsible group-data-[collapsible=icon]:hidden"
    >
      <SidebarGroup>
        <SidebarGroupLabel asChild>
          <CollapsibleTrigger>
            {label}
            <ChevronRight className="h-4 w-4 ml-1 transition-transform group-data-[state=open]/collapsible:rotate-90" />
          </CollapsibleTrigger>
        </SidebarGroupLabel>

        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              {chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                  <SidebarMenuButton asChild>
                    <a href="#">
                      <span className="truncate">{chat.title}</span>
                    </a>
                  </SidebarMenuButton>

                  <ItemActionsMenu />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}

export const SidebarOptions = () => {
  return (
    <>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href="#">
                <Plus />
                <span className="group-data-[collapsible=icon]:hidden">New Chat</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <ChatGroup label="Pinned" chats={pinnedChats} />
      <ChatGroup label="Recent Chats" chats={recentChats} />
    </>
  )
}
