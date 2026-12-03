"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  className?: string;
  variant?: "pill" | "underline";
}

export function Tabs({
  items,
  activeId,
  onChange,
  layoutId = "tabs-indicator",
  className,
  variant = "pill",
}: TabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto no-scrollbar",
        variant === "pill" && "p-1 rounded-2xl bg-surface-muted border border-border",
        variant === "underline" && "border-b border-border gap-4",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors cursor-pointer select-none",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              variant === "pill"
                ? "min-h-[40px] px-3.5 py-2 text-xs sm:text-sm rounded-xl"
                : "min-h-[44px] px-1 py-2.5 text-sm",
              isActive
                ? variant === "pill"
                  ? "text-primary-fg"
                  : "text-primary"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            {isActive && variant === "pill" ? (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                aria-hidden="true"
              />
            ) : null}
            {isActive && variant === "underline" ? (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary rounded-full"
                aria-hidden="true"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined ? (
                <span
                  className={cn(
                    "px-1.5 py-0.5 text-[11px] rounded-full leading-none",
                    isActive
                      ? variant === "pill"
                        ? "bg-primary-fg/20 text-primary-fg"
                        : "bg-primary-soft text-primary"
                      : "bg-border text-ink-secondary"
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

