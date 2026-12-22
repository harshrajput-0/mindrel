import Link from "next/link";
import { Logo } from "@/components/icons/Logo";
import { GithubIcon } from "@/components/icons/BrandIcons";
import { Wrap } from "@/components/public/Wrap";
import { GITHUB_URL } from "@/lib/constants";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
      // Paid plans are a future idea. Bring the link back when there is a pricing section:
      // { label: "Pricing", href: "/#pricing" },
      { label: "Docs", href: "/docs" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Developer", href: "/developer" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="border-border bg-background border-t pt-16 pb-10">
      <Wrap>
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <Logo textClassName="text-lg" />
            <p className="text-muted-foreground mt-2.5 max-w-[26ch] text-sm">
              Learn and build together.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-foreground mb-3.5 text-[13.5px] font-semibold">{col.title}</h3>
              <ul className="flex flex-col">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground hover:text-foreground block py-1.5 text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-border text-muted-foreground mt-14 flex flex-wrap items-center justify-between gap-3.5 border-t pt-7 text-[13px]">
          <p>© 2026 Mindrel. All rights reserved.</p>
          <Link
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hover:text-foreground"
          >
            <GithubIcon className="h-5 w-5" />
          </Link>
        </div>
      </Wrap>
    </footer>
  );
}
