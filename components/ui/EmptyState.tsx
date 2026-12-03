import React from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

interface StateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  icon,
  className,
}: StateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-border-strong bg-surface/70 px-6 py-12",
        className
      )}
    >
      <div className="h-14 w-14 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-4">
        {icon ?? <Inbox className="h-7 w-7" aria-hidden="true" />}
      </div>
      <h3 className="text-base sm:text-lg font-bold text-ink">{title}</h3>
      <p className="text-sm text-ink-secondary max-w-md mt-1.5">{description}</p>
      {actionLabel || secondaryActionLabel ? (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
          {actionLabel && onAction ? (
            <Button onClick={onAction}>{actionLabel}</Button>
          ) : null}
          {secondaryActionLabel && onSecondaryAction ? (
            <Button variant="outline" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this section right now. Please try again.",
  actionLabel = "Retry",
  onAction,
  className,
}: Partial<StateProps>) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center text-center rounded-2xl border border-danger/30 bg-danger-soft/30 px-6 py-10",
        className
      )}
    >
      <div className="h-12 w-12 rounded-2xl bg-danger-soft text-danger flex items-center justify-center mb-3">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      <p className="text-sm text-ink-secondary max-w-md mt-1">{description}</p>
      {onAction ? (
        <Button variant="outline" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

