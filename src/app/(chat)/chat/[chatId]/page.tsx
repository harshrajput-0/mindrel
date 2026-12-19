import { Suspense } from "react";
import { notFound } from "next/navigation";
import { caller } from "@/trpc/server";
import { ChatShell } from "@/components/chat/ChatShell";

export default function Page({ params }: { params: Promise<{ chatId: string }> }) {
    // cacheComponents: reading params/cookies/db must be inside Suspense
    return (
        <Suspense fallback={null}>
            <Loader params={params} />
        </Suspense>
    )
}

async function Loader({ params }: { params: Promise<{ chatId: string }> }) {
    const { chatId } = await params;

    // The ID will exist only on url until first message was sent
    const chat = await caller.chat.get({ chatId }).catch(() => notFound());
    return <ChatShell chatId={chatId} initialMessages={chat?.messages ?? []} />
}