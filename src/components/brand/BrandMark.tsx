import { cn } from "@/lib/utils";

/** Álamo's mark: the same shape as public/favicon.svg. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl bg-brand-mark text-wine-deep",
        className,
      )}
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="currentColor">
        <polygon points="10,0 20,20 13,16.4 10,20 7,16.4 0,20" />
      </svg>
    </span>
  );
}
