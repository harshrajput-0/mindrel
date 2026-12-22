"use client";

import { useQuery } from "@tanstack/react-query";
import { MobileSidebarTrigger } from "../layout/MobileSidebarTrigger";
import { useTRPC } from "@/trpc/client";
import { FilesPopover } from "./FilesPopover";
import { ShareDialog } from "./ShareDialog";
import { ThemeToggle } from "../layout/ThemeToggle";

export function AppHeader({
  chatId,
  onOpenFile,
}: {
  chatId: string;
  onOpenFile: (runId: string, path: string) => void;
}) {
  const trpc = useTRPC();
  const { data: meta } = useQuery(trpc.chat.meta.queryOptions({ chatId }));
  const title = meta?.title ?? "New chat"; // meta is null until the first message is saved
  const saved = Boolean(meta);

  return (
    <header className="border-border bg-background z-30 flex h-13 shrink-0 items-center justify-between border-b px-3">
      <div className="flex min-w-0 items-center gap-2">
        <MobileSidebarTrigger />
        <h1 title={title} className="text-foreground min-w-0 truncate text-sm font-medium">
          {title}
        </h1>
      </div>
      <div className="flex gap-2">
        <ThemeToggle className="md:hidden" />
        <FilesPopover chatId={chatId} disabled={!saved} onOpenFile={onOpenFile} />
        <ShareDialog chatId={chatId} shareToken={meta?.shareToken ?? null} disabled={!saved} />
      </div>
    </header>
  );
}
