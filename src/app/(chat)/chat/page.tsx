import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default function Page() {
  // cacheComponents: connection() makes this dynamic, so it must be behind
  // Suspense, not called directly in the page itself (see [chatId]/page.tsx
  // for the same pattern).
  return (
    <Suspense fallback={null}>
      <Redirector />
    </Suspense>
  );
}

async function Redirector() {
  // Create dynamic uuid on every request.
  // Otherwise uuid is made at BUILD time and shared by everyone
  await connection();
  return redirect(`/chat/${crypto.randomUUID()}`);
}
