import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authInputClass } from "@/components/auth/styles";
import { cn } from "@/lib/utils";

interface TextFieldProps extends ComponentProps<"input"> {
  id: string;
  label: string;
}

// A label with an input under it. Everything else (value, onChange, type...) goes straight to <input>.
export function TextField({ id, label, className, ...inputProps }: TextFieldProps) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium">
        {label}
      </Label>
      <Input id={id} className={cn(authInputClass, className)} {...inputProps} />
    </div>
  );
}
