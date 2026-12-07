import type { ContactChannel } from "@/lib/types";

interface ContactInfoProps {
  channels: ContactChannel[];
}

export function ContactInfo({ channels }: ContactInfoProps) {
  return (
    <div className="flex-1 basis-70">
      <h2 className="text-muted-foreground mb-4 text-xs font-semibold tracking-wide uppercase">
        Other ways to reach us
      </h2>
      <div className="flex flex-col gap-4 text-sm">
        {channels.map((channel) => (
          <div key={channel.label}>
            <div className="text-muted-foreground mb-0.5 text-[12.5px]">{channel.label}</div>
            <a href={channel.href} className="hover:underline">
              {channel.value}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
