import { Mail, LifeBuoy } from "lucide-react";
import type { ContactChannel } from "@/lib/types";

interface ContactInfoProps {
  channels: ContactChannel[];
}

export function ContactInfo({ channels }: ContactInfoProps) {
  return (
    <div>
      <h2 className="text-signal mb-6 text-[13px] font-semibold tracking-[0.08em] uppercase">
        Other ways to reach us
      </h2>
      <div className="flex flex-col gap-4">
        {channels.map((channel, i) => {
          const Icon = i === 0 ? Mail : LifeBuoy;
          return (
            <a
              key={channel.label}
              href={channel.href}
              className="border-border bg-card hover:border-signal flex items-center gap-4 rounded-2xl border p-5 transition-colors"
            >
              <span className="bg-signal-soft text-signal flex size-11 shrink-0 items-center justify-center rounded-xl">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="text-muted-foreground block text-[12.5px]">{channel.label}</span>
                <span className="text-[15.5px] font-medium">{channel.value}</span>
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
