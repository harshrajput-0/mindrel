import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarTrigger
} from "@/components/ui/sidebar"

import { Logo } from "@/components/icons/Logo"

export function AppSidebar() {
  return (
   <Sidebar collapsible="icon">
          <SidebarHeader
      className="
        group/header h-13 shrink-0 border-b border-sidebar-border px-3
        flex items-center justify-between
        group-data-[collapsible=icon]:grid group-data-[collapsible=icon]:place-items-center
        group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0
      "
    >
<Logo
  textClassName="group-data-[collapsible=icon]:hidden"
  className="
    transition-opacity duration-150
    group-data-[collapsible=icon]:[grid-area:1/1]
    group-data-[collapsible=icon]:group-hover/header:opacity-0
  "
/>
      <SidebarTrigger
        className="
          opacity-0 transition-opacity duration-150
          group-hover/header:opacity-100 focus-visible:opacity-100
          group-data-[collapsible=icon]:[grid-area:1/1]
        "
      />
    </SidebarHeader>
      <SidebarContent>
        <SidebarGroup />
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}