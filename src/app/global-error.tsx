"use client";

import "./globals.css";
import { ServerErrorScreen } from "@/components/errors/ServerErrorScreen";
import { themeInitScript } from "@/themes";

// The last safety net: shown when the root layout itself crashes.
// It replaces the whole page, so it must bring its own <html> and <body>.
export default function GlobalError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* The layout that normally applies the theme and dark mode is gone, so apply them here */}
        <script
          dangerouslySetInnerHTML={{
            __html: themeInitScript(),
          }}
        />
        <ServerErrorScreen {...props} />
      </body>
    </html>
  );
}
