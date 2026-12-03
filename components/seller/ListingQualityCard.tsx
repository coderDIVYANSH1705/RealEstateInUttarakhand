import React from "react";
import { Lightbulb, Sparkles } from "lucide-react";
import type { Property } from "@/types";
import { Badge, Card } from "@/components/ui";

export function evaluateListingQuality(input: {
  imagesCount: number;
  amenitiesCount: number;
  descriptionLength: number;
  highlightsCount: number;
  verified?: boolean;
}): { score: number; tips: string[] } {
  let score = 20;
  const tips: string[] = [];

  if (input.imagesCount >= 4) {
    score += 25;
  } else {
    score += input.imagesCount * 6;
    const needed = Math.max(1, 4 - input.imagesCount);
    tips.push(`Add ${needed} more photo${needed > 1 ? "s" : ""} to improve visibility (+15% clicks).`);
  }

  if (input.amenitiesCount >= 5) {
    score += 20;
  } else {
    score += input.amenitiesCount * 4;
    tips.push("Select at least 5 amenities (e.g., Power Backup, EV Charging).");
  }

  if (input.descriptionLength >= 100) {
    score += 15;
  } else {
    score += 5;
    tips.push("Expand description to 100+ characters covering sunlight and transit access.");
  }

  if (input.highlightsCount >= 2) {
    score += 10;
  } else {
    tips.push("Add 2–3 concise locality highlights (metro, schools, parks).");
  }

  if (input.verified) {
    score += 10;
  }

  return { score: Math.min(100, score), tips };
}

export function ListingQualityCard({ property }: { property: Property }) {
  const { score, tips } = evaluateListingQuality({
    imagesCount: property.images.length,
    amenitiesCount: property.amenities.length,
    descriptionLength: property.description.length,
    highlightsCount: property.highlights.length,
    verified: property.verified,
  });

  return (
    <Card className="p-4 space-y-3 bg-primary-soft/30 border-primary/20">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          Listing Quality Score
        </span>
        <Badge variant={score >= 85 ? "success" : score >= 65 ? "primary" : "warning"}>
          {score} / 100
        </Badge>
      </div>
      <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${score}%` }}
        />
      </div>
      {tips.length > 0 ? (
        <ul className="space-y-1.5 pt-1">
          {tips.slice(0, 2).map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-1.5 text-xs text-ink-secondary"
            >
              <Lightbulb className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs font-medium text-success">
          Top-tier listing! Optimized for high buyer conversion.
        </p>
      )}
    </Card>
  );
}

