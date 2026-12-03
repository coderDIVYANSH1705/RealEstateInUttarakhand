"use client";

import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BedDouble,
  GitCompareArrows,
  Heart,
  MapPin,
  Maximize2,
  TrendingDown,
} from "lucide-react";
import type { PropertyWithMatch } from "@/types";
import { cn, formatArea, formatINR } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";

interface PropertyCardProps {
  item: PropertyWithMatch;
  layout?: "grid" | "list";
  isSaved: boolean;
  isComparing: boolean;
  onToggleSave: () => void;
  onToggleCompare: () => void;
}

export function PropertyCard({
  item,
  layout = "grid",
  isSaved,
  isComparing,
  onToggleSave,
  onToggleCompare,
}: PropertyCardProps) {
  const { property, match } = item;
  const isList = layout === "list";

  return (
    <Card
      interactive
      className={cn(
        "overflow-hidden flex",
        isList ? "flex-col sm:flex-row" : "flex-col"
      )}
    >
      {/* Image */}
      <div
        className={cn(
          "relative bg-surface-muted overflow-hidden shrink-0",
          isList ? "h-48 sm:h-auto sm:w-64" : "h-48 w-full"
        )}
      >
        <Link href={`/properties/${property.id}`} className="block h-full w-full">
          <PropertyImage src={property.images[0]} alt={property.title} />
        </Link>

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap gap-1">
            {property.verified ? (
              <Badge variant="success" className="shadow-xs">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                Verified
              </Badge>
            ) : null}
            {property.priceDropPercent ? (
              <Badge variant="accent" className="shadow-xs">
                <TrendingDown className="h-3 w-3" aria-hidden="true" />
                {property.priceDropPercent}% Drop
              </Badge>
            ) : null}
          </div>
          <Badge variant="primary" className="shadow-xs">
            {match.score}% Match
          </Badge>
        </div>

        {/* Save heart */}
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? "Remove from shortlist" : "Add to shortlist"}
          className={cn(
            "absolute bottom-2.5 right-2.5 min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer",
            isSaved
              ? "bg-accent text-accent-fg shadow-md"
              : "bg-black/45 text-white hover:bg-black/65"
          )}
        >
          <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3 min-w-0">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-ink">
              {formatINR(property.priceInr, property.intent)}
            </p>
            <span className="text-xs text-ink-muted">
              ₹{property.pricePerSqFt.toLocaleString("en-IN")}/sq.ft
            </span>
          </div>

          <Link
            href={`/properties/${property.id}`}
            className="block text-sm sm:text-base font-bold text-ink hover:text-primary transition-colors line-clamp-1"
          >
            {property.title}
          </Link>

          <p className="flex items-center gap-1 text-xs text-ink-secondary truncate">
            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span className="truncate">
              {property.locality}, {property.city}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium text-ink-secondary">
            {property.bhk > 0 ? (
              <span className="inline-flex items-center gap-1 bg-surface-muted px-2 py-0.5 rounded-md">
                <BedDouble className="h-3 w-3 text-primary" aria-hidden="true" />
                {property.bhk} BHK
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 bg-surface-muted px-2 py-0.5 rounded-md">
              <Maximize2 className="h-3 w-3 text-primary" aria-hidden="true" />
              {formatArea(property.areaSqFt)}
            </span>
            <span className="bg-surface-muted px-2 py-0.5 rounded-md">
              {property.possession === "ready" ? "Ready" : "Under Construction"}
            </span>
          </div>

          {match.reasons[0] ? (
            <p className="text-[11px] font-semibold text-primary pt-1 truncate">
              ✓ {match.reasons[0]}
            </p>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-border">
          <Link href={`/properties/${property.id}`} className="flex-1">
            <Button variant="primary" size="sm" className="w-full min-h-[40px]">
              View Details
            </Button>
          </Link>
          <Button
            variant={isComparing ? "accent" : "outline"}
            size="sm"
            onClick={onToggleCompare}
            aria-pressed={isComparing}
            className="min-h-[40px] px-3"
            title={isComparing ? "Added to compare" : "Compare property"}
          >
            <GitCompareArrows className="h-4 w-4" />
            <span className="text-xs">{isComparing ? "Comparing" : "Compare"}</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}

