"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTRPC } from "@/trpc/client";

export function ShareDialog({
    chatId,
    shareToken,
    disabled,
}: {
    chatId: string;
    shareToken: string | null;
    disabled?: boolean;
}) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const refresh = () => queryClient.invalidateQueries(trpc.chat.meta.queryFilter({ chatId }));

    const share = useMutation(trpc.chat.share.mutationOptions({ onSuccess: refresh }));
    const unshare = useMutation(trpc.chat.unshare.mutationOptions({ onSuccess: refresh }));

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={disabled}>
                    <Share /> Share
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Share this chat</DialogTitle>
                    <DialogDescription>
                        Anyone with the link can read the conversation and the code files it generated, including messages you
                        send later. They cannot write in it. Attached files and the model&apos;s thinking are not shared.
                    </DialogDescription>
                </DialogHeader>

                {shareToken ? (
                    <>
                        <ShareLink token={shareToken} />
                        <Button variant="outline" disabled={unshare.isPending} onClick={() => unshare.mutate({ chatId })}>
                            Stop sharing
                        </Button>
                    </>
                ) : (
                    <Button disabled={share.isPending} onClick={() => share.mutate({ chatId })}>
                        {share.isPending ? "Creating link…" : "Create link"}
                    </Button>
                )}
                {share.error && <p className="text-destructive text-sm">{share.error.message}</p>}
            </DialogContent>
        </Dialog>
    );
}

// Only mounted while the dialog is open, so using `window` here is safe (no server render)
function ShareLink({ token }: { token: string }) {
    const [copied, setCopied] = useState(false);
    const url = `${window.location.origin}/share/${token}`;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url); // needs https or localhost
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // Not allowed (for example http://192.168.x.x while testing): the person can copy from the box
        }
    };

    return (
        <div className="flex gap-2">
            <input
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="border-input bg-muted h-9 min-w-0 flex-1 rounded-md border px-2 text-sm"
            />
            <Button size="icon" variant="outline" onClick={copy} aria-label="Copy link">
                {copied ? <Check /> : <Copy />}
            </Button>
        </div>
    );
}