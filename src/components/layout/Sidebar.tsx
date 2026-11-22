import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarTrigger,
} from "@/components/ui/sidebar"

import { Logo } from "@/components/icons/Logo"

import { SidebarOptions } from "./SidebarOptions"
import { SidebarFoot } from "./SidebarFoot"

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader
        className="
          group/header h-13 shrink-0 border-b border-sidebar-border px-3
          flex flex-row items-center justify-between
          group-data-[collapsible=icon]:grid group-data-[collapsible=icon]:place-items-center
          group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0
        "
      >
        <Logo
          textClassName="group-data-[collapsible=icon]:hidden"
          className="
            transition-opacity duration-300 ease-in-out
            group-data-[collapsible=icon]:[grid-area:1/1]
            group-data-[collapsible=icon]:pointer-events-none
            group-data-[collapsible=icon]:group-hover/header:opacity-0
          "
        />
        <SidebarTrigger
          className="
            relative z-10 opacity-0 transition-opacity duration-150
            group-hover/header:opacity-100 focus-visible:opacity-100
            group-data-[collapsible=icon]:[grid-area:1/1]
          "
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarOptions />
      </SidebarContent>

      <SidebarFoot />
    </Sidebar>
  )
}