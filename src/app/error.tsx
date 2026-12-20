"use client";

import { ServerErrorScreen } from "@/components/errors/ServerErrorScreen";

// 500. Shown when a page crashes while rendering. The root layout stays in place.
export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ServerErrorScreen {...props} />;
}
