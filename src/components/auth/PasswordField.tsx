"use client";

import type { ChangeEvent, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authInputClass } from "@/components/auth/styles";

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  autoComplete?: "current-password" | "new-password";
  value: string;
  visible: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onToggleVisibility: () => void;
  /** Optional element on the right of the label, e.g. "Forgot password?" */
  trailingSlot?: ReactNode;
}

export function PasswordField({
  id,
  label,
  placeholder = "••••••••",
  autoComplete,
  value,
  visible,
  onChange,
  onToggleVisibility,
  trailingSlot,
}: PasswordFieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <Label htmlFor={id} className="text-[13.5px] font-medium">
          {label}
        </Label>
        {trailingSlot}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          className={`${authInputClass} pr-12`}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={visible ? "Hide password" : "Show password"}
          className="text-sub hover:text-foreground absolute top-1 right-1 flex h-9 w-9 items-center justify-center rounded-lg"
        >
          {visible ? (
            <EyeOff className="h-[18px] w-[18px]" />
          ) : (
            <Eye className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>
    </div>
  );
}
