import { siteUrl } from "@/lib/site";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

// Tells search engines the site's name and logo
const organization = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Mindrel",
  url: siteUrl,
  logo: `${siteUrl}/mindrel-logo.svg`,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organization }} />
      <PublicHeader />
      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      <PublicFooter />
    </div>
  );
}
