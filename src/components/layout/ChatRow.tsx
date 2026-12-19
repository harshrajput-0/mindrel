"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTRPC } from "@/trpc/client";

interface ChatRowProps {
    chat: { id: string; title: string; pinned: boolean };
    active: boolean;
}

export function ChatRow({ chat, active }: ChatRowProps) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const router = useRouter();
    const { isMobile, setOpenMobile } = useSidebar();

    const [renaming, setRenaming] = useState(false);
    const [draft, setDraft] = useState(chat.title);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const cancelled = useRef(false); // Escape pressed: do not save on blur

    const refresh = () => {
        queryClient.invalidateQueries(trpc.chat.list.queryFilter());
        queryClient.invalidateQueries(trpc.chat.meta.queryFilter({ chatId: chat.id }));
    };

    const rename = useMutation(trpc.chat.rename.mutationOptions({ onSuccess: refresh }));
    const setPinned = useMutation(trpc.chat.setPinned.mutationOptions({ onSuccess: refresh }));
    const remove = useMutation(
        trpc.chat.remove.mutationOptions({
            onSuccess: () => {
                setConfirmDelete(false);
                refresh();
                if (active) router.push("/chat"); // the open chat was deleted: go to a new one
            },
        }),
    );

    const commitRename = () => {
        if (cancelled.current) {
            cancelled.current = false;
            return;
        }
        const title = draft.trim();
        setRenaming(false);
        if (title && title !== chat.title) rename.mutate({ chatId: chat.id, title });
        else setDraft(chat.title);
    };

    if (renaming) {
        return (
            <SidebarMenuItem>
                <input
                    autoFocus
                    value={draft}
                    maxLength={80}
                    onChange={(e) => setDraft(e.target.value)}
                    onFocus={(e) => e.currentTarget.select()}
                    onBlur={commitRename}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur(); // blur saves
                        if (e.key === "Escape") {
                            cancelled.current = true;
                            setDraft(chat.title);
                            setRenaming(false);
                        }
                    }}
                    className="border-input bg-background focus-visible:ring-ring/50 h-8 w-full rounded-md border px-2 text-sm outline-none focus-visible:ring-2"
                />
            </SidebarMenuItem>
        );
    }

    return (
        <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={active}>
                <Link
                    href={`/chat/${chat.id}`}
                    title={chat.title}
                    onClick={() => isMobile && setOpenMobile(false)}
                >
                    <span className="truncate">{chat.title}</span>
                </Link>
            </SidebarMenuButton>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <SidebarMenuAction showOnHover aria-label="Chat options">
                        <MoreVertical />
                    </SidebarMenuAction>
                </DropdownMenuTrigger>
                {/* Without this, Radix gives focus back to the menu button and steals it from the rename input */}
                <DropdownMenuContent align="end" className="w-40" onCloseAutoFocus={(e) => e.preventDefault()}>
                    <DropdownMenuItem onSelect={() => setPinned.mutate({ chatId: chat.id, pinned: !chat.pinned })}>
                        {chat.pinned ? <PinOff /> : <Pin />}
                        {chat.pinned ? "Unpin" : "Pin"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => {
                            setDraft(chat.title);
                            setRenaming(true);
                        }}
                    >
                        <Pencil /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDelete(true)}>
                        <Trash2 /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete this chat?</DialogTitle>
                        <DialogDescription>
                            “{chat.title}” and the files it generated will be deleted. This cannot be undone, and a shared link
                            stops working.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate({ chatId: chat.id })}>
                            {remove.isPending ? "Deleting…" : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </SidebarMenuItem>
    );
}