"use client";

import { Switch } from "@/components/ui/switch";
import { notifRows } from "@/lib/data/settings";
import type { NotifPrefs } from "@/lib/types";

interface NotificationsTabProps {
  notifPrefs: NotifPrefs;
  onToggle: (key: keyof NotifPrefs) => void;
}

export function NotificationsTab({ notifPrefs, onToggle }: NotificationsTabProps) {
  return (
    <div className="divide-y divide-border py-2">
      {notifRows.map((row) => (
        <div key={row.key} className="flex items-center justify-between py-3.5">
          <div>
            <p className="text-sm text-foreground">{row.label}</p>
            <p className="text-xs text-sub">{row.description}</p>
          </div>
          <Switch
            checked={notifPrefs[row.key]}
            onCheckedChange={() => onToggle(row.key)}
            aria-label={row.label}
          />
        </div>
      ))}
    </div>
  );
}
