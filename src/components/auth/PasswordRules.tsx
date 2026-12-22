import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordRule {
  label: string;
  met: boolean;
}

// The small checklist under a password field. Each rule gets a tick once it is met.
export function PasswordRules({ rules }: { rules: PasswordRule[] }) {
  return (
    <ul className="mt-2 grid gap-1.5">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={cn(
            "flex items-center gap-2 text-[13px]",
            rule.met ? "text-foreground" : "text-sub",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "flex h-3.5 w-3.5 items-center justify-center rounded-full border",
              rule.met ? "bg-signal border-signal" : "border-input",
            )}
          >
            {rule.met && <Check className="text-background h-2.5 w-2.5" strokeWidth={3.5} />}
          </span>
          {rule.label}
          <span className="sr-only">{rule.met ? "(done)" : "(not done yet)"}</span>
        </li>
      ))}
    </ul>
  );
}
