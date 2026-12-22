import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { cookiePolicy } from "@/lib/data/legal";

export const metadata: Metadata = { title: "Cookie Policy" };

export default function CookiePolicyPage() {
  return <LegalPage doc={cookiePolicy} />;
}
