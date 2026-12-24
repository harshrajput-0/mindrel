import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { privacy } from "@/lib/data/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What data Mindrel collects, how it is used and your choices.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <LegalPage doc={privacy} />;
}
