import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface GlassInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, label, error, icon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-sm font-medium text-white/80">{label}</label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full h-10 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 px-4 text-sm text-white placeholder:text-white/40 outline-none transition-all duration-200",
              "focus:bg-white/15 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              icon && "pl-10",
              error && "border-red-400/50 focus:border-red-400/50 focus:ring-red-400/20",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-300">{error}</p>}
      </div>
    );
  }
);

GlassInput.displayName = "GlassInput";
