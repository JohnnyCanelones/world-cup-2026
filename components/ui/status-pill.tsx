import { cn } from "@/lib/utils";

type StatusPillProps = {
  children: React.ReactNode;
  tone?: "green" | "amber" | "blue" | "neutral";
};

export function StatusPill({ children, tone = "neutral" }: StatusPillProps) {
  return (
    <span
      className={cn("inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide", {
        "bg-neon-500/[0.15] text-neon-400": tone === "green",
        "bg-amber-400/[0.15] text-amber-200": tone === "amber",
        "bg-sky-400/[0.15] text-sky-200": tone === "blue",
        "bg-white/10 text-zinc-300": tone === "neutral"
      })}
    >
      {children}
    </span>
  );
}
