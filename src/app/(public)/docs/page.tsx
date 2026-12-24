import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/DocsShell";

export const metadata: Metadata = {
  title: "Docs",
  description: "How Mindrel works: the guide, router and models.",
  alternates: { canonical: "/docs" },
};

// Docs and FAQ are separate pages: this one is how-to and reference, /faq is quick answers.
export default function DocsPage() {
  return <DocsShell />;
}
