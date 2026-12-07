import { MobileSidebarTrigger } from "../layout/MobileSidebarTrigger";
import { Button } from "../ui/button";

import { Share, File } from "lucide-react";

export function AppHeader({ title }: { title?: string }) {
  return (
    <header className="border-border bg-background sticky top-0 z-30 flex h-13 shrink-0 items-center justify-between border-b px-3">
      <div className="flex min-w-0 items-center gap-2">
        {/* Hidden on md+ — desktop uses the SidebarTrigger in the sidebar's own header */}
        <MobileSidebarTrigger />
        <h1 className="text-foreground min-w-0 truncate text-sm font-medium">
          {title ?? "New chat"}
        </h1>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm">
          <File />
        </Button>

        <Button variant="outline" size="sm">
          <Share /> Share
        </Button>
      </div>
    </header>
  );
}
