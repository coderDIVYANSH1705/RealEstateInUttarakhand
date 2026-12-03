"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  Home,
  LayoutGrid,
  MapPin,
  Sparkles,
  Trees,
} from "lucide-react";
import type { PropertyType } from "@/types";
import { cn } from "@/lib/utils";

export type FeedCategory = "matches" | "all" | PropertyType;

interface CategoryOption {
  id: FeedCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CATEGORIES: CategoryOption[] = [
  { id: "matches", label: "Matches", icon: Sparkles },
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "apartment", label: "Apartments", icon: Building2 },
  { id: "villa", label: "Villas", icon: Trees },
  { id: "plot", label: "Plots", icon: MapPin },
  { id: "independent_house", label: "Independent Houses", icon: Home },
  { id: "commercial", label: "Commercial", icon: Briefcase },
];

interface CategoryBarProps {
  active: FeedCategory;
  onSelect: (category: FeedCategory) => void;
  matchCount?: number;
}

export function CategoryBar({ active, onSelect, matchCount }: CategoryBarProps) {
  return (
    <div
      role="tablist"
      aria-label="Property discovery categories"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-3 px-3 sm:mx-0 sm:px-0"
    >
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = active === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(cat.id)}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-full px-4 min-h-[44px] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer select-none shrink-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isActive
                ? "text-primary-fg"
                : "bg-surface border border-border-strong text-ink-secondary hover:text-ink hover:bg-surface-muted"
            )}
          >
            {isActive ? (
              <motion.span
                layoutId="buyer-category-indicator"
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-full bg-primary shadow-sm"
                aria-hidden="true"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Icon
                className={cn(
                  "h-4 w-4",
                  isActive && cat.id === "matches" ? "text-accent" : ""
                )}
                aria-hidden="true"
              />
              <span>{cat.label}</span>
              {cat.id === "matches" && matchCount !== undefined ? (
                <span
                  className={cn(
                    "px-1.5 py-0.5 text-[11px] rounded-full leading-none",
                    isActive
                      ? "bg-primary-fg/20 text-primary-fg"
                      : "bg-primary-soft text-primary"
                  )}
                >
                  {matchCount}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

