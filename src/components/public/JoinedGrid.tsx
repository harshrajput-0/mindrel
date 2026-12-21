import { cn } from "@/lib/utils";

interface JoinedGridProps extends React.ComponentProps<"div"> {
  cols?: 3 | 4;
}

/**
 * Cards that share one outer border, separated by 1px lines (the grid's own gap shows the
 * border colour through). Used for features, stats and "how it's built".
 */
export function JoinedGrid({ cols = 3, className, ...props }: JoinedGridProps) {
  return (
    <div
      className={cn(
        "bg-border border-border grid gap-px overflow-hidden rounded-3xl border shadow-sm",
        cols === 3 ? "grid-cols-1 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
      {...props}
    />
  );
}
