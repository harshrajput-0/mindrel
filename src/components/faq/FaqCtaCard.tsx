import Link from "next/link";
import { Button } from "@/components/ui/button";

interface FaqCtaCardProps {
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

export function FaqCtaCard({ title, description, actionLabel, actionHref }: FaqCtaCardProps) {
  return (
    <div className="border-border bg-card rounded-3xl border p-7 shadow-sm">
      <div className="font-heading mb-1.5 text-lg font-semibold">{title}</div>
      <p className="text-muted-foreground mb-5 text-[15px] leading-relaxed">{description}</p>
      <Button asChild className="h-11 rounded-xl px-6">
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </div>
  );
}
