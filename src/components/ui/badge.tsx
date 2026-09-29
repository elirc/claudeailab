import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants: Record<string, string> = {
    default: "border-transparent bg-white text-gray-900",
    secondary: "border-transparent bg-gray-800 text-gray-100",
    destructive: "border-transparent bg-red-900 text-red-100",
    outline: "text-gray-100",
  };
  return (
    <div className={cn("inline-flex items-center rounded-full border border-gray-700 px-2.5 py-0.5 text-xs font-semibold transition-colors", variants[variant], className)} {...props} />
  );
}

export { Badge };
