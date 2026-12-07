import Link from "next/link";
import { Button } from "@/components/ui/button";

interface CtaBannerProps {
  title?: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

export function CtaBanner({ title, description, actionLabel, actionHref }: CtaBannerProps) {
  return (
    <section className="px-6 py-14 text-center">
      {title && <h2 className="mb-2.5 text-[22px] font-semibold">{title}</h2>}
      <p className="text-muted-foreground mb-5 text-sm">{description}</p>
      <Button asChild size="lg">
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </section>
  );
}
