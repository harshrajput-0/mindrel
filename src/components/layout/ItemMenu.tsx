import { MoreVertical, 
  // Pencil, Trash2, Plus 
} from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { SidebarMenuAction } from "@/components/ui/sidebar"
import { ReactNode } from "react"

function ItemMenuContent() {
  return (
    <PopoverContent align="end" className="w-40 p-1">
      <button className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground hover:bg-accent hover:text-accent-foreground">
        {/* <Pencil className="h-4 w-4" /> */}
        Rename
      </button>
      <button className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground hover:bg-accent hover:text-accent-foreground">
        {/* <Plus className="h-4 w-4" /> */}
        Rename
      </button>
      <div className="my-1 h-px bg-border" />
      <button className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-accent">
        {/* <Trash2 className="h-4 w-4" /> */}
        Delete
      </button>
    </PopoverContent>
  )
}

interface ItemWithMenuProps {
  icon: ReactNode
  label: string
}


export function ItemWithMenu({ icon, label }: ItemWithMenuProps) {
  return (
    <div className="group flex items-center justify-between rounded-md px-3 py-2 hover:bg-accent">
      <span className="flex items-center gap-2 text-sm text-foreground">
        {icon}
        {label}
      </span>
      <Popover>
        <PopoverTrigger asChild>
          <button className="rounded p-1 text-muted-foreground opacity-0 hover:bg-accent group-hover:opacity-100">
            <MoreVertical className="h-4 w-4" />
          </button>
        </PopoverTrigger>
        <ItemMenuContent />
      </Popover>
    </div>
  )
}


export function ItemActionsMenu() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <SidebarMenuAction showOnHover>
          <MoreVertical className="h-4 w-4" />
        </SidebarMenuAction>
      </PopoverTrigger>
      <ItemMenuContent />
    </Popover>
  )
}