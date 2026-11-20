import { MobileSidebarTrigger } from "./MobileSidebarTrigger"
import { ThemeToggle } from "./ThemeToggle"

export function AppHeader({ title }: { title?: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-13 shrink-0 items-center justify-between border-b border-border bg-background px-3">
      <div className="flex min-w-0 items-center gap-2">
        {/* Hidden on md+ — desktop uses the SidebarTrigger in the sidebar's own header */}
        <MobileSidebarTrigger />
        <h1 className="min-w-0 truncate text-sm font-medium text-foreground">
          {title ?? "New chat"}
        </h1>
      </div>

      <ThemeToggle />
    </header>
  )
}