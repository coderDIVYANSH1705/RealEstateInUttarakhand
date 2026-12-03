"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import type { FurnishingStatus, PossessionStatus, PropertyFilters, PropertyType } from "@/types";
import {
  AMENITIES_LIST,
  CITY_LOCALITIES,
  PROPERTY_TYPES,
  SUPPORTED_CITIES,
} from "@/lib/config";
import { formatINR } from "@/lib/utils";
import { Button, Chip, Select } from "@/components/ui";

interface FilterPanelProps {
  filters: PropertyFilters;
  onChange: (next: PropertyFilters) => void;
  onReset: () => void;
}

export function FilterPanel({ filters, onChange, onReset }: FilterPanelProps) {
  const localities =
    filters.city && filters.city !== "all"
      ? CITY_LOCALITIES[filters.city] ?? []
      : [];

  const toggleAmenity = (amenity: string) => {
    const next = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    onChange({ ...filters, amenities: next });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
          Refine Results
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          Reset
        </Button>
      </div>

      {/* City & Locality */}
      <div className="space-y-3">
        <Select
          label="City"
          value={filters.city}
          onChange={(e) =>
            onChange({ ...filters, city: e.target.value, locality: "all" })
          }
          options={[
            { value: "all", label: "All Cities" },
            ...SUPPORTED_CITIES.map((c) => ({ value: c, label: c })),
          ]}
        />

        {localities.length > 0 ? (
          <Select
            label="Locality"
            value={filters.locality}
            onChange={(e) => onChange({ ...filters, locality: e.target.value })}
            options={[
              { value: "all", label: `All in ${filters.city}` },
              ...localities.map((l) => ({ value: l, label: l })),
            ]}
          />
        ) : null}
      </div>

      {/* Budget Max */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-ink">Max Budget</span>
          <span className="font-bold text-primary">
            {formatINR(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={5000000}
          max={55000000}
          step={1000000}
          value={filters.maxPrice}
          onChange={(e) =>
            onChange({ ...filters, maxPrice: Number(e.target.value) })
          }
          className="w-full accent-primary cursor-pointer"
          aria-label="Maximum budget"
        />
        <div className="flex justify-between text-[11px] text-ink-muted">
          <span>₹50 Lakh</span>
          <span>₹5.5 Cr</span>
        </div>
      </div>

      {/* Property Type */}
      <Select
        label="Property Type"
        value={filters.category}
        onChange={(e) =>
          onChange({
            ...filters,
            category: e.target.value as "all" | PropertyType,
          })
        }
        options={[
          { value: "all", label: "All Types" },
          ...PROPERTY_TYPES.map((pt) => ({ value: pt.value, label: pt.label })),
        ]}
      />

      {/* BHK */}
      <div className="space-y-2">
        <span className="block text-sm font-medium text-ink">BHK</span>
        <div className="flex flex-wrap gap-1.5">
          {[null, 2, 3, 4].map((b) => (
            <Chip
              key={String(b)}
              compact
              selected={filters.bhk === b}
              onClick={() => onChange({ ...filters, bhk: b })}
            >
              {b === null ? "Any" : `${b} BHK`}
            </Chip>
          ))}
        </div>
      </div>

      {/* Furnishing */}
      <Select
        label="Furnishing"
        value={filters.furnishing}
        onChange={(e) =>
          onChange({
            ...filters,
            furnishing: e.target.value as FurnishingStatus | "all",
          })
        }
        options={[
          { value: "all", label: "Any Furnishing" },
          { value: "furnished", label: "Furnished" },
          { value: "semi_furnished", label: "Semi-Furnished" },
          { value: "unfurnished", label: "Unfurnished" },
        ]}
      />

      {/* Possession */}
      <Select
        label="Possession"
        value={filters.possession}
        onChange={(e) =>
          onChange({
            ...filters,
            possession: e.target.value as PossessionStatus | "all",
          })
        }
        options={[
          { value: "all", label: "Any Timeline" },
          { value: "ready", label: "Ready to Move" },
          { value: "under_construction", label: "Under Construction" },
        ]}
      />

      {/* Amenities */}
      <div className="space-y-2">
        <span className="block text-sm font-medium text-ink">Amenities</span>
        <div className="flex flex-wrap gap-1.5">
          {AMENITIES_LIST.slice(0, 8).map((amenity) => (
            <Chip
              key={amenity}
              compact
              showCheck
              selected={filters.amenities.includes(amenity)}
              onClick={() => toggleAmenity(amenity)}
            >
              {amenity}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

