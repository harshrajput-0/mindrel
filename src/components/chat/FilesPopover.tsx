"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { File, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTRPC } from "@/trpc/client";

export function FilesPopover({
    chatId,
    disabled,
    onOpenFile,
}: {
    chatId: string;
    disabled?: boolean;
    onOpenFile: (runId: string, path: string) => void;
}) {
    const trpc = useTRPC();
    const [open, setOpen] = useState(false);
    // Only asks while open, and again every time it opens
    const { data, isLoading } = useQuery(
        trpc.chat.files.queryOptions({ chatId }, { enabled: open, staleTime: 0 }),
    );

    const generated = data?.generated.filter((g) => g.paths.length > 0) ?? [];
    const sent = data?.sent ?? [];

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" disabled={disabled} aria-label="Files in this chat">
                    <File />
                </Button>
            </PopoverTrigger>

            <PopoverContent align="end" className="max-h-96 w-80 overflow-y-auto p-2">
                {isLoading && <p className="text-muted-foreground p-2 text-sm">Loading…</p>}
                {!isLoading && generated.length === 0 && sent.length === 0 && (
                    <p className="text-muted-foreground p-2 text-sm">No files in this chat yet.</p>
                )}

                {generated.length > 0 && (
                    <section>
                        <h2 className="text-muted-foreground px-2 py-1 text-xs font-medium">Generated</h2>
                        {generated.map((run) => (
                            <div key={run.runId} className="mb-2">
                                <div className="flex items-center justify-between gap-2 px-2">
                                    <p className="min-w-0 truncate text-sm font-medium">{run.title}</p>
                                    <a
                                        href={`/api/runs/${run.runId}/zip`}
                                        download
                                        className="text-muted-foreground hover:text-foreground shrink-0 text-xs underline"
                                    >
                                        .zip
                                    </a>
                                </div>
                                {run.paths.map((path) => (
                                    <button
                                        key={path}
                                        type="button"
                                        title={path}
                                        onClick={() => {
                                            onOpenFile(run.runId, path);
                                            setOpen(false);
                                        }}
                                        className="hover:bg-accent block w-full truncate rounded-md px-2 py-1 text-left font-mono text-xs"
                                    >
                                        {path}
                                    </button>
                                ))}
                            </div>
                        ))}
                    </section>
                )}

                {sent.length > 0 && (
                    <section>
                        <h2 className="text-muted-foreground px-2 py-1 text-xs font-medium">Sent by you</h2>
                        {sent.map((file, i) => (
                            <a
                                key={`${file.messageId}-${i}`}
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 px-2 py-1 text-sm hover:underline"
                            >
                                <FileText className="text-muted-foreground size-4 shrink-0" />
                                <span className="min-w-0 truncate" title={file.name}>{file.name}</span>
                            </a>
                        ))}
                    </section>
                )}
            </PopoverContent>
        </Popover>
    );
}