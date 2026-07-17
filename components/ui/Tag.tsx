import { cn } from "@/lib/utils";
import { pastelSolid, type PastelColor } from "@/components/ui/pastel";

export function Tag({
  color = "pink",
  className,
  children,
}: {
  color?: PastelColor;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-ink",
        pastelSolid[color],
        className
      )}
    >
      {children}
    </span>
  );
}
