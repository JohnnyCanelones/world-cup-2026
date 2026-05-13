import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full min-w-0 max-w-full rounded-md border border-white/[0.12] bg-surface-900/80 px-3 text-white outline-none transition placeholder:text-zinc-500 focus:border-neon-400 focus:ring-2 focus:ring-neon-400/[0.20]",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";
