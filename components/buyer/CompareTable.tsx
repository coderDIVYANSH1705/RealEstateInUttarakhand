"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  GitCompareArrows,
  Plus,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { scorePropertyForBuyer } from "@/lib/matching";
import { formatArea, formatINR } from "@/lib/utils";
import { Badge, Button, Card, EmptyState, ScoreRing } from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";

export function CompareTable() {
  const router = useRouter();
  const properties = useAppStore((s) => s.properties);
  const compareIds = useAppStore((s) => s.compareIds);
  const buyerPreferences = useAppStore((s) => s.buyerPreferences);
  const removeCompareProperty = useAppStore((s) => s.removeCompareProperty);
  const toggleCompareProperty = useAppStore((s) => s.toggleCompareProperty);

  const selected = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((property) => ({
      property,
      match: scorePropertyForBuyer(property, buyerPreferences),
    }));

  const suggestions = properties
    .filter((p) => p.status === "live" && !compareIds.includes(p.id))
    .slice(0, 3);

  if (selected.length === 0) {
    return (
      <EmptyState
        icon={<GitCompareArrows className="h-7 w-7" />}
        title="Compare up to 3 properties side-by-side"
        description="Tap Compare on any property card to inspect price per sq.ft, match score, and amenities side-by-side."
        actionLabel="Browse Properties"
        onAction={() => router.push("/")}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
            Side-by-Side Comparison ({selected.length}/3)
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Compare pricing, carpet area, possession timeline, and match fit.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => router.push("/")}>
          Add More Homes
        </Button>
      </div>

      {/* Horizontal-scroll-safe comparison grid */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-surface-muted/40">
                <th className="p-4 w-44 text-xs font-bold uppercase tracking-wider text-ink-muted align-top">
                  Feature
                </th>
                {selected.map(({ property }) => (
                  <th key={property.id} className="p-4 align-top min-w-[210px]">
                    <div className="relative h-32 w-full rounded-xl overflow-hidden bg-surface-muted mb-2.5">
                      <PropertyImage src={property.images[0]} alt={property.title} sizes="260px" />
                      <button
                        type="button"
                        onClick={() => removeCompareProperty(property.id)}
                        aria-label={`Remove ${property.title} from compare`}
                        className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <Link
                      href={`/properties/${property.id}`}
                      className="text-sm font-bold text-ink hover:text-primary line-clamp-2"
                    >
                      {property.title}
                    </Link>
                    <p className="text-xs font-normal text-ink-muted mt-0.5">
                      {property.locality}, {property.city}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              <tr>
                <td className="p-4 font-semibold text-ink-secondary">Match Score</td>
                {selected.map(({ property, match }) => (
                  <td key={property.id} className="p-4">
                    <div className="flex items-center gap-2.5">
                      <ScoreRing score={match.score} size={48} strokeWidth={4} />
                      <Badge variant="primary">{match.label}</Badge>
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink-secondary">Price</td>
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4 font-extrabold text-ink">
                    {formatINR(property.priceInr, property.intent)}
                    <span className="block text-xs font-normal text-ink-muted">
                      ₹{property.pricePerSqFt.toLocaleString("en-IN")}/sq.ft
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink-secondary">Configuration</td>
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4 font-medium">
                    {property.bhk > 0 ? `${property.bhk} BHK` : property.type.toUpperCase()} ·{" "}
                    {formatArea(property.areaSqFt)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink-secondary">Possession</td>
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4">
                    {property.possession === "ready"
                      ? "Ready to Move"
                      : property.possessionDate ?? "Under Construction"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink-secondary">Furnishing</td>
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4 capitalize">
                    {property.furnishing.replace("_", " ")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink-secondary">Verification</td>
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4">
                    {property.verified ? (
                      <Badge variant="success">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="outline">Pending Check</Badge>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-ink-secondary align-top">
                  Amenities
                </td>
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {property.amenities.slice(0, 6).map((a) => (
                        <Badge key={a} variant="default" className="text-[11px]">
                          {a}
                        </Badge>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4" />
                {selected.map(({ property }) => (
                  <td key={property.id} className="p-4">
                    <Link href={`/properties/${property.id}`}>
                      <Button size="sm" className="w-full">
                        View Property
                      </Button>
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {selected.length < 3 && suggestions.length > 0 ? (
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
            Quick Add to Comparison
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {suggestions.map((p) => (
              <Card key={p.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink truncate">{p.title}</p>
                  <p className="text-[11px] text-ink-muted">
                    {p.locality} · {formatINR(p.priceInr, p.intent)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleCompareProperty(p.id)}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add
                </Button>
              </Card>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

