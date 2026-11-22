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
    <div className="mt-10 rounded-[10px] border border-border bg-muted/40 p-6 text-center">
      <div className="mb-1.5 text-[14.5px] font-semibold">{title}</div>
      <p className="mb-3.5 text-[13.5px] text-muted-foreground">{description}</p>
      <Button asChild size="sm">
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </div>
  );
}
