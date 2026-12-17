"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { useEffect, useRef } from "react";

export function ClaimGuestData() {
    const { data: session } = useSession();
    const router = useRouter();
    const doneFor = useRef<string | null>(null);

    useEffect(() => {
        const userId = session?.user.id;

        if (!userId || doneFor.current === userId) return;
        doneFor.current = userId;

        fetch("/api/owner/claim", { method: "POST" }).then((res) => (res.ok ? res.json() : null)).then((data) => {
            if (data?.claimed > 0) router.refresh();
        }).catch(() => {
            //
        });
    }, [session?.user.id, router]);

    return null;
}