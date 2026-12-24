import type { Metadata } from "next";
import { Inter, Space_Grotesk, Geist_Mono, Story_Script, VT323 } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { TRPCReactProvider } from "@/trpc/client";
import { themeInitScript } from "@/themes";
import { siteUrl } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Extra fonts: only downloaded when a theme or the font setting uses them
const storyScript = Story_Script({
  variable: "--font-story-script",
  weight: "400",
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});

const vt323 = VT323({
  variable: "--font-vt323",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: { google: "9B3li-2sRg_UbuQuD1LNCKVcRPONTLDVUsw_L7WKsJg" },
  // The picture is app/opengraph-image.png. Title and description come from each page.
  openGraph: { type: "website", siteName: "Mindrel" },
  twitter: { card: "summary_large_image" },
  applicationName: "Mindrel",
  title: { default: "Mindrel · Chat, build, research and talk", template: "%s · Mindrel" },
  description:
    "A free AI assistant that chats, researches the web, talks with you out loud and builds real apps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <TRPCReactProvider>
      <html
        lang="en"
        suppressHydrationWarning
        className={`${inter.variable} ${spaceGrotesk.variable} ${geistMono.variable} ${storyScript.variable} ${vt323.variable} h-full antialiased`}
      >
        <head>
          {/* Applies the saved theme + light/dark before first paint (no flash) */}
          <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
        </head>
        <body suppressHydrationWarning>
          <TooltipProvider>{children}</TooltipProvider>
        </body>
      </html>
    </TRPCReactProvider>
  );
}
