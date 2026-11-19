"use client"

import { Plus, ChevronDown, Pin, MessageSquare } from "lucide-react"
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
  icon: Icon,
  chats,
}: {
  label: string
  icon: React.ElementType
  chats: { id: string; title: string }[]
}) {
  return (
    <Collapsible defaultOpen className="group/collapsible">
      <SidebarGroup>
        <SidebarGroupLabel asChild>
          <CollapsibleTrigger>
            <Icon className="mr-1 h-4 w-4" />
            {label}
            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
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
                <span>New Chat</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <ChatGroup label="Pinned" icon={Pin} chats={pinnedChats} />
      <ChatGroup label="Recent Chats" icon={MessageSquare} chats={recentChats} />
    </>
  )
}