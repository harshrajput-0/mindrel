import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { privacy } from "@/lib/data/legal";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return <LegalPage doc={privacy} />;
}
