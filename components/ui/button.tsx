import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400 disabled:pointer-events-none disabled:opacity-50",
        {
          "bg-neon-500 px-4 py-2.5 text-surface-900 shadow-glow hover:bg-neon-400":
            variant === "primary",
          "border border-white/[0.12] bg-white/[0.08] px-4 py-2.5 text-white hover:bg-white/[0.12]":
            variant === "secondary",
          "px-3 py-2 text-zinc-200 hover:bg-white/[0.08]": variant === "ghost",
          "bg-red-500 px-4 py-2.5 text-white hover:bg-red-400": variant === "danger",
          "h-9 px-3 text-sm": size === "sm",
          "h-11 px-4": size === "md",
          "h-10 w-10 p-0": size === "icon"
        },
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";
