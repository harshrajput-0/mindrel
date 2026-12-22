import { ExternalLink } from "lucide-react";
import { PageHero } from "@/components/landing/Hero";
import type { DeveloperProfile } from "@/lib/types";

interface DeveloperHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  profile: DeveloperProfile;
}

/** Page hero with the developer's profile card beside the text. */
export function DeveloperHero({ eyebrow, title, description, profile }: DeveloperHeroProps) {
  return (
    <PageHero
      eyebrow={eyebrow}
      title={title}
      description={description}
      aside={
        <aside className="border-border bg-card rounded-3xl border p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-signal text-signal-foreground font-heading flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-semibold">
              {profile.initial}
            </div>
            <div>
              <div className="font-heading text-lg font-semibold">{profile.name}</div>
              <div className="text-muted-foreground text-sm">{profile.role}</div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {profile.chips.map((chip) => (
              <span
                key={chip}
                className="border-border bg-muted text-muted-foreground rounded-pill border px-3 py-1 text-[12.5px]"
              >
                {chip}
              </span>
            ))}
          </div>
          <ul className="border-border mt-6 divide-y border-t">
            {profile.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-signal flex items-center justify-between py-3 text-[15px] transition-colors"
                >
                  {link.label}
                  <ExternalLink className="text-muted-foreground size-4" />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      }
    />
  );
}
