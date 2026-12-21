import { cn } from "@/lib/utils";

/**
 * The one width rule for every public page: full width up to 1800px, then centered.
 * Header, footer and all sections use this, so their edges always line up.
 */
export function Wrap({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("mx-auto w-full max-w-[1800px] px-6 lg:px-16", className)} {...props} />
  );
}
