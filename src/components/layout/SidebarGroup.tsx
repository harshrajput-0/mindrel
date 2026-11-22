import React from 'react'

// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from "@/components/ui/collapsible";

import { Plus } from "lucide-react"
// import { ChevronDown } from "lucide-react"



import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupAction,
    SidebarGroupContent,
    // SidebarMenuAction,
    // SidebarMenuBadge,
    // SidebarMenuButton,
    // SidebarMenuItem,
} from "@/components/ui/sidebar"




export const SidebarGroups = () => {
    return (
        <>
            <SidebarGroup>
                <SidebarGroupLabel>Application</SidebarGroupLabel>
                <SidebarGroupAction>
                    <Plus /> <span className="sr-only">Add Project</span>
                </SidebarGroupAction>
                <SidebarGroupContent></SidebarGroupContent>
            </SidebarGroup>
        </>

    )
}

