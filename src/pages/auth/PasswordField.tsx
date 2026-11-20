"use client";

import type { ChangeEvent, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  visible: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onToggleVisibility: () => void;
  /** Optional element rendered to the right of the label, e.g. "Forgot password?" */
  trailingSlot?: ReactNode;
}

export function PasswordField({
  id,
  label,
  placeholder = "••••••••",
  value,
  visible,
  onChange,
  onToggleVisibility,
  trailingSlot,
}: PasswordFieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <Label htmlFor={id} className="text-[12.5px] font-normal text-sub">
          {label}
        </Label>
        {trailingSlot}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="h-auto rounded-lg py-2.5 pr-9 text-sm"
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-sub"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
