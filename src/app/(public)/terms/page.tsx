import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { terms } from "@/lib/data/legal";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The terms for using Mindrel, the free AI assistant.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
