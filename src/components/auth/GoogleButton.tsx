import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/icons/BrandIcons";
import { authButtonClass } from "@/components/auth/styles";
import { cn } from "@/lib/utils";

interface GoogleButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function GoogleButton({ label, onClick, disabled }: GoogleButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      disabled={disabled}
      className={cn(authButtonClass, "gap-2.5")}
    >
      <GoogleIcon className="h-[18px] w-[18px]" />
      {label}
    </Button>
  );
}
