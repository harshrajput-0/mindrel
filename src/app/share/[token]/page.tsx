import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, loadChatMessages } from "@/lib/db";
import { MessageList } from "@/components/chat/MessageList";

// A private chat must not appear in Google, even with the link
export const metadata: Metadata = { title: "Shared chat", robots: { index: false, follow: false } };

export default function Page({ params }: { params: Promise<{ token: string }> }) {
    return (
        <Suspense fallback={null}>
            <SharedChat params={params} />
        </Suspense>
    );
}

async function SharedChat({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const chat = await prisma.chat.findUnique({
        where: { shareToken: token },
        select: { id: true, title: true },
    });
    if (!chat) notFound(); // never shared, or sharing was stopped

    const messages = await loadChatMessages(chat.id, { isOwner: false });

    return (
        <div className="bg-background flex h-svh flex-col">
            <header className="border-border flex h-13 shrink-0 items-center justify-between border-b px-4">
                <h1 className="min-w-0 truncate text-sm font-medium">{chat.title}</h1>
                <Link href="/chat" className="text-sm underline">
                    Start your own chat
                </Link>
            </header>
            {/* No handlers passed = read only (all MessageList props are optional) */}
            <MessageList messages={messages} />
        </div>
    );
}