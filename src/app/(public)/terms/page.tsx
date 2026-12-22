import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { terms } from "@/lib/data/legal";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
