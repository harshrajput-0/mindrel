import {
  MoreVertical,
  // Pencil, Trash2, Plus
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarMenuAction } from "@/components/ui/sidebar";
import { ReactNode } from "react";

function ItemMenuContent() {
  return (
    <PopoverContent align="end" className="w-40 p-1">
      <button className="text-foreground hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
        {/* <Pencil className="h-4 w-4" /> */}
        Rename
      </button>
      <button className="text-foreground hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
        {/* <Plus className="h-4 w-4" /> */}
        Rename
      </button>
      <div className="bg-border my-1 h-px" />
      <button className="text-destructive hover:bg-accent flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
        {/* <Trash2 className="h-4 w-4" /> */}
        Delete
      </button>
    </PopoverContent>
  );
}

interface ItemWithMenuProps {
  icon: ReactNode;
  label: string;
}

export function ItemWithMenu({ icon, label }: ItemWithMenuProps) {
  return (
    <div className="group hover:bg-accent flex items-center justify-between rounded-md px-3 py-2">
      <span className="text-foreground flex items-center gap-2 text-sm">
        {icon}
        {label}
      </span>
      <Popover>
        <PopoverTrigger asChild>
          <button className="text-muted-foreground hover:bg-accent rounded p-1 opacity-0 group-hover:opacity-100">
            <MoreVertical className="h-4 w-4" />
          </button>
        </PopoverTrigger>
        <ItemMenuContent />
      </Popover>
    </div>
  );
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
  );
}
