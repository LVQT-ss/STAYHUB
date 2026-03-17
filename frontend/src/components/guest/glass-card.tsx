import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hover?: boolean;
}

export function GlassCard({
  children,
  className,
  hover = false,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-[0_8px_32px_rgba(129,140,248,0.2)]",
        hover &&
          "transition-all duration-300 hover:bg-white/15 hover:shadow-[0_8px_32px_rgba(129,140,248,0.35)] hover:border-white/30 hover:-translate-y-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
