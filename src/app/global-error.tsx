"use client";

import "./globals.css";
import { ServerErrorScreen } from "@/components/errors/ServerErrorScreen";

// The last safety net: shown when the root layout itself crashes.
// It replaces the whole page, so it must bring its own <html> and <body>.
export default function GlobalError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        {/* The layout that normally applies dark mode is gone, so apply it here */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
        <ServerErrorScreen {...props} />
      </body>
    </html>
  );
}
