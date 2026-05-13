import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "min-w-0 max-w-full rounded-lg border border-white/10 bg-white/[0.06] shadow-2xl shadow-black/20",
        className
      )}
      {...props}
    />
  );
}
