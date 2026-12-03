"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  showCheck?: boolean;
  compact?: boolean;
}

export function Chip({
  selected = false,
  showCheck = false,
  compact = false,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border font-medium transition-all duration-150 cursor-pointer select-none whitespace-nowrap",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
        compact ? "min-h-[36px] px-3 py-1 text-xs" : "min-h-[44px] px-4 py-2 text-sm",
        selected
          ? "border-primary bg-primary text-primary-fg shadow-sm"
          : "border-border-strong bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink",
        className
      )}
      {...props}
    >
      {showCheck && selected ? (
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}

