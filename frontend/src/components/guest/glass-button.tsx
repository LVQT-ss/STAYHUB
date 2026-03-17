import { cn } from "@/lib/utils";

interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
}

export function GlassButton({
  children,
  className,
  variant = "default",
  size = "default",
  ...props
}: GlassButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        // Variants
        variant === "default" &&
          "backdrop-blur-md bg-white/15 border border-white/20 text-white hover:bg-white/25 hover:border-white/30",
        variant === "primary" &&
          "bg-gradient-to-r from-indigo-500 to-violet-500 text-white border border-indigo-400/30 hover:from-indigo-400 hover:to-violet-400 shadow-lg shadow-indigo-500/25",
        variant === "ghost" &&
          "text-white/80 hover:text-white hover:bg-white/10",
        variant === "outline" &&
          "border border-white/30 text-white hover:bg-white/10",
        // Sizes
        size === "default" && "h-10 px-5 rounded-xl text-sm",
        size === "sm" && "h-8 px-3 rounded-lg text-xs",
        size === "lg" && "h-12 px-8 rounded-xl text-base",
        size === "icon" && "h-10 w-10 rounded-xl",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
