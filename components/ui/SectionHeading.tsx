import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left"
      )}
    >
      {eyebrow && (
        <p className="font-rounded text-sm font-semibold uppercase tracking-widest text-pastel-orange-deep">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-ink-light">{subtitle}</p>}
    </div>
  );
}
