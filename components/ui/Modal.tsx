"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  /** On desktop, render as a right side drawer instead of centered dialog */
  desktopSidePanel?: boolean;
}

const sizeWidths: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "md:max-w-md",
  md: "md:max-w-lg",
  lg: "md:max-w-2xl",
  xl: "md:max-w-4xl",
};

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  desktopSidePanel = false,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={title ?? "Dialog"}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-overlay backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Panel: Bottom sheet on mobile, Centered Modal or Right Side Panel on desktop */}
          <motion.div
            initial={{ y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className={cn(
              "relative z-10 w-full bg-surface text-ink border-t md:border border-border shadow-elevated flex flex-col max-h-[90dvh]",
              "rounded-t-3xl md:rounded-2xl",
              desktopSidePanel
                ? "md:fixed md:right-4 md:top-4 md:bottom-4 md:max-h-none md:w-[420px] md:rounded-2xl"
                : cn("md:mx-4", sizeWidths[size])
            )}
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
              <div className="h-1.5 w-10 rounded-full bg-border-strong" />
            </div>

            {title || subtitle ? (
              <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-border shrink-0">
                <div>
                  {title ? (
                    <h2 className="text-lg font-bold tracking-tight text-ink">
                      {title}
                    </h2>
                  ) : null}
                  {subtitle ? (
                    <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 inline-flex items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : null}

            <div className="overflow-y-auto px-5 py-4 flex-1">{children}</div>

            {footer ? (
              <div className="px-5 py-3.5 border-t border-border bg-surface-muted/40 shrink-0 pb-safe rounded-b-2xl">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

