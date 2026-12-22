import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { caller } from "@/trpc/server";
import { ChatShell } from "@/components/chat/ChatShell";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Chat", robots: { index: false } };

export default function Page({ params }: { params: Promise<{ chatId: string }> }) {
  // cacheComponents: reading params/cookies/db must be inside Suspense
  return (
    <Suspense fallback={null}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ chatId: string }> }) {
  const session = await getSession();
  if (!session) redirect("/api/session-expired");

  const { chatId } = await params;

  // The ID will exist only on url until first message was sent
  const chat = await caller.chat.get({ chatId }).catch(() => notFound());
  return <ChatShell chatId={chatId} initialMessages={chat?.messages ?? []} />;
}
