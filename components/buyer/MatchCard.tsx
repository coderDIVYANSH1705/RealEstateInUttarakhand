"use client";

import React from "react";
import Link from "next/link";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import {
  BadgeCheck,
  BedDouble,
  ChevronRight,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Sparkles,
  TrendingDown,
  X,
} from "lucide-react";
import type { PropertyWithMatch } from "@/types";
import { cn, formatArea, formatINR } from "@/lib/utils";
import { Badge, Button, ScoreRing } from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";

interface MatchCardProps {
  item: PropertyWithMatch;
  isSaved: boolean;
  onSave: () => void;
  onDismiss: () => void;
  onChat: () => void;
  draggable?: boolean;
  className?: string;
}

export function MatchCard({
  item,
  isSaved,
  onSave,
  onDismiss,
  onChat,
  draggable = false,
  className,
}: MatchCardProps) {
  const { property, match } = item;
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-8, 8]);
  const saveOpacity = useTransform(x, [40, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -40], [1, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -110 || info.velocity.x < -500) {
      onDismiss();
    } else if (info.offset.x > 110 || info.velocity.x > 500) {
      onSave();
    }
  };

  const labelVariant =
    match.label === "Perfect match"
      ? "success"
      : match.label === "Great match"
        ? "primary"
        : "accent";

  return (
    <motion.article
      style={draggable ? { x, rotate } : undefined}
      drag={draggable ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={draggable ? handleDragEnd : undefined}
      whileTap={draggable ? { cursor: "grabbing" } : undefined}
      className={cn(
        "relative rounded-3xl border border-border bg-surface text-ink shadow-elevated overflow-hidden select-none",
        draggable && "cursor-grab touch-pan-y",
        className
      )}
    >
      {/* Swipe indicators */}
      {draggable ? (
        <>
          <motion.div
            style={{ opacity: saveOpacity }}
            className="pointer-events-none absolute top-5 left-5 z-20 rounded-xl border-2 border-success bg-success/90 px-3 py-1 text-sm font-extrabold text-ink-inverse shadow-md -rotate-6"
          >
            SAVE
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute top-5 right-5 z-20 rounded-xl border-2 border-danger bg-danger/90 px-3 py-1 text-sm font-extrabold text-ink-inverse shadow-md rotate-6"
          >
            PASS
          </motion.div>
        </>
      ) : null}

      {/* Image Header */}
      <div className="relative h-56 sm:h-64 w-full bg-surface-muted overflow-hidden">
        <PropertyImage
          src={property.images[0]}
          alt={property.title}
          sizes="(max-width: 768px) 100vw, 600px"
          priority
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
          aria-hidden="true"
        />

        {/* Top badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {property.verified ? (
              <Badge variant="success" className="shadow-xs">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified
              </Badge>
            ) : null}
            {property.priceDropPercent ? (
              <Badge variant="accent" className="shadow-xs">
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                {property.priceDropPercent}% Drop
              </Badge>
            ) : null}
          </div>
          <Badge variant={labelVariant} className="shadow-xs">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {match.label}
          </Badge>
        </div>

        {/* Bottom price overlay */}
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3 text-white">
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-none">
              {formatINR(property.priceInr, property.intent)}
            </p>
            <p className="text-xs text-white/85 mt-1 font-medium">
              ₹{property.pricePerSqFt.toLocaleString("en-IN")}/sq.ft
              {property.negotiable ? " · Negotiable" : ""}
            </p>
          </div>
          <div className="rounded-2xl bg-surface/95 backdrop-blur-xs p-1 shadow-md">
            <ScoreRing score={match.score} size={58} strokeWidth={5} />
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 space-y-4">
        <div>
          <Link
            href={`/properties/${property.id}`}
            className="text-base sm:text-lg font-bold text-ink hover:text-primary transition-colors line-clamp-1"
          >
            {property.title}
          </Link>
          <p className="flex items-center gap-1.5 text-xs sm:text-sm text-ink-secondary mt-1">
            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span className="truncate">
              {property.locality}, {property.city}
            </span>
          </p>
        </div>

        {/* Key Specs */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-secondary">
          {property.bhk > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 py-1">
              <BedDouble className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {property.bhk} BHK
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 py-1">
            <Maximize2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {formatArea(property.areaSqFt)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 py-1">
            {property.possession === "ready" ? "Ready to Move" : `Possession ${property.possessionDate ?? "Soon"}`}
          </span>
        </div>

        {/* Why this matches */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Why this matches
          </p>
          <div className="flex flex-wrap gap-1.5">
            {match.reasons.length > 0 ? (
              match.reasons.map((reason) => (
                <Badge key={reason} variant="primary" className="font-medium">
                  {reason}
                </Badge>
              ))
            ) : (
              <Badge variant="default">Matches your active city search</Badge>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          <Button
            variant="outline"
            onClick={onDismiss}
            aria-label="Not interested"
            title="Not interested"
            className="border-danger/30 text-danger hover:bg-danger-soft/40 px-2"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline text-xs">Pass</span>
          </Button>
          <Button
            variant={isSaved ? "accent" : "outline"}
            onClick={onSave}
            aria-label={isSaved ? "Remove from saved" : "Save property"}
            title={isSaved ? "Saved" : "Save"}
            className="px-2"
          >
            <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
            <span className="hidden sm:inline text-xs">{isSaved ? "Saved" : "Save"}</span>
          </Button>
          <Button
            variant="secondary"
            onClick={onChat}
            aria-label="Chat with seller"
            className="px-2"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline text-xs">Chat</span>
          </Button>
          <Link href={`/properties/${property.id}`} className="block">
            <Button variant="primary" className="w-full px-2" aria-label="View details">
              <span className="text-xs">Details</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

