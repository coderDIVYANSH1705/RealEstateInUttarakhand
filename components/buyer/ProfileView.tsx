"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2,
  LogOut,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import type { BuyerPurpose, PossessionStatus, PropertyType } from "@/types";
import {
  AMENITIES_LIST,
  CITY_LOCALITIES,
  PROPERTY_TYPES,
  SUPPORTED_CITIES,
} from "@/lib/config";
import { formatINR } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Badge, Button, Card, Chip, useToast } from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";

export function ProfileView() {
  const router = useRouter();
  const { toast } = useToast();

  const session = useAppStore((s) => s.session);
  const theme = useAppStore((s) => s.theme);
  const buyerPreferences = useAppStore((s) => s.buyerPreferences);
  const siteVisits = useAppStore((s) => s.siteVisits);
  const properties = useAppStore((s) => s.properties);

  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const updateBuyerPreferences = useAppStore((s) => s.updateBuyerPreferences);
  const switchRole = useAppStore((s) => s.switchRole);
  const logout = useAppStore((s) => s.logout);
  const resetDemoData = useAppStore((s) => s.resetDemoData);

  const completeness = useMemo(() => {
    let score = 20;
    if (buyerPreferences.cities.length > 0) score += 20;
    if (buyerPreferences.localities.length > 0) score += 15;
    if (buyerPreferences.propertyTypes.length > 0) score += 15;
    if (buyerPreferences.bhkOptions.length > 0) score += 15;
    if (buyerPreferences.amenities.length > 0) score += 15;
    return Math.min(100, score);
  }, [buyerPreferences]);

  const toggleList = <T extends string | number>(list: T[], val: T): T[] =>
    list.includes(val) ? list.filter((i) => i !== val) : [...list, val];

  const availableLocalities = buyerPreferences.cities.flatMap((city) =>
    (CITY_LOCALITIES[city] ?? []).map((loc) => ({ city, loc }))
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Identity Card */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 rounded-2xl overflow-hidden bg-surface-muted shrink-0">
            <PropertyImage src={session?.avatar} alt={session?.name ?? "User"} sizes="80px" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-extrabold text-ink">
                {session?.name ?? "Guest"}
              </h1>
              <Badge variant="primary" className="capitalize">
                {session?.role ?? "buyer"}
              </Badge>
              {session?.isDemo ? <Badge variant="accent">Demo Account</Badge> : null}
            </div>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              {session?.email} · {session?.phone}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            leftIcon={theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const next = session?.role === "seller" ? "buyer" : "seller";
              switchRole(next);
              router.push(next === "seller" ? "/seller" : "/");
            }}
          >
            Switch to {session?.role === "seller" ? "Buyer" : "Seller"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              router.push("/auth");
            }}
            leftIcon={<LogOut className="h-4 w-4 text-danger" />}
          >
            Sign Out
          </Button>
        </div>
      </Card>

      {/* Buyer Profile Completeness & Live Preference Editor */}
      {session?.role !== "seller" ? (
        <Card className="p-5 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                Live Match Preferences
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary">
                Changes re-score all properties automatically in real time.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-success" />
              <span className="text-sm font-extrabold text-ink">
                {completeness}% Complete
              </span>
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
            <div
              className="h-full bg-success transition-all duration-300 rounded-full"
              style={{ width: `${completeness}%` }}
            />
          </div>

          {/* Budget */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Budget Range</span>
              <span className="text-sm font-extrabold text-primary">
                {formatINR(buyerPreferences.budgetMin)} –{" "}
                {formatINR(buyerPreferences.budgetMax)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-xs font-medium text-ink-secondary space-y-1">
                Min: {formatINR(buyerPreferences.budgetMin)}
                <input
                  type="range"
                  min={3000000}
                  max={40000000}
                  step={500000}
                  value={buyerPreferences.budgetMin}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updateBuyerPreferences({
                      budgetMin: v,
                      budgetMax: Math.max(v + 1000000, buyerPreferences.budgetMax),
                    });
                  }}
                  className="w-full accent-primary cursor-pointer"
                />
              </label>
              <label className="text-xs font-medium text-ink-secondary space-y-1">
                Max: {formatINR(buyerPreferences.budgetMax)}
                <input
                  type="range"
                  min={5000000}
                  max={60000000}
                  step={500000}
                  value={buyerPreferences.budgetMax}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updateBuyerPreferences({
                      budgetMax: v,
                      budgetMin: Math.min(buyerPreferences.budgetMin, v - 1000000),
                    });
                  }}
                  className="w-full accent-primary cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Cities */}
          <div className="space-y-2">
            <span className="text-sm font-semibold text-ink block">Preferred Cities</span>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_CITIES.map((city) => (
                <Chip
                  key={city}
                  compact
                  showCheck
                  selected={buyerPreferences.cities.includes(city)}
                  onClick={() =>
                    updateBuyerPreferences({
                      cities: toggleList(buyerPreferences.cities, city),
                    })
                  }
                >
                  {city}
                </Chip>
              ))}
            </div>
          </div>

          {/* Localities */}
          {availableLocalities.length > 0 ? (
            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink block">
                Preferred Localities
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableLocalities.map(({ city, loc }) => (
                  <Chip
                    key={`${city}-${loc}`}
                    compact
                    showCheck
                    selected={buyerPreferences.localities.includes(loc)}
                    onClick={() =>
                      updateBuyerPreferences({
                        localities: toggleList(buyerPreferences.localities, loc),
                      })
                    }
                  >
                    {loc}
                  </Chip>
                ))}
              </div>
            </div>
          ) : null}

          {/* Property Types & BHK */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink block">Property Types</span>
              <div className="flex flex-wrap gap-1.5">
                {PROPERTY_TYPES.map((pt) => (
                  <Chip
                    key={pt.value}
                    compact
                    showCheck
                    selected={buyerPreferences.propertyTypes.includes(
                      pt.value as PropertyType
                    )}
                    onClick={() =>
                      updateBuyerPreferences({
                        propertyTypes: toggleList(
                          buyerPreferences.propertyTypes,
                          pt.value as PropertyType
                        ),
                      })
                    }
                  >
                    {pt.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink block">BHK Options</span>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5].map((b) => (
                  <Chip
                    key={b}
                    compact
                    showCheck
                    selected={buyerPreferences.bhkOptions.includes(b)}
                    onClick={() =>
                      updateBuyerPreferences({
                        bhkOptions: toggleList(buyerPreferences.bhkOptions, b),
                      })
                    }
                  >
                    {b === 5 ? "5+ BHK" : `${b} BHK`}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          {/* Possession & Purpose */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink block">Possession</span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { value: "ready", label: "Ready" },
                    { value: "under_construction", label: "Under Construction" },
                    { value: "any", label: "Any" },
                  ] as { value: PossessionStatus | "any"; label: string }[]
                ).map((opt) => (
                  <Chip
                    key={opt.value}
                    compact
                    selected={buyerPreferences.possession === opt.value}
                    onClick={() => updateBuyerPreferences({ possession: opt.value })}
                  >
                    {opt.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink block">Purpose</span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { value: "self_use", label: "Self-Use" },
                    { value: "investment", label: "Investment" },
                  ] as { value: BuyerPurpose; label: string }[]
                ).map((opt) => (
                  <Chip
                    key={opt.value}
                    compact
                    selected={buyerPreferences.purpose === opt.value}
                    onClick={() => updateBuyerPreferences({ purpose: opt.value })}
                  >
                    {opt.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          {/* Must-have amenities */}
          <div className="space-y-2">
            <span className="text-sm font-semibold text-ink block">
              Must-Have Amenities
            </span>
            <div className="flex flex-wrap gap-1.5">
              {AMENITIES_LIST.map((amenity) => (
                <Chip
                  key={amenity}
                  compact
                  showCheck
                  selected={buyerPreferences.amenities.includes(amenity)}
                  onClick={() =>
                    updateBuyerPreferences({
                      amenities: toggleList(buyerPreferences.amenities, amenity),
                    })
                  }
                >
                  {amenity}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetDemoData();
                toast({ title: "Demo data restored", variant: "info" });
              }}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Reset Demo Data
            </Button>
            <Button
              onClick={() => {
                toast({
                  title: "Matches updated!",
                  description: "Opening your refreshed match feed.",
                  variant: "success",
                });
                router.push("/");
              }}
            >
              View Updated Matches
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Scheduled Site Visits */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 text-primary" />
            Scheduled Site Visits ({siteVisits.length})
          </h2>
        </div>
        {siteVisits.length === 0 ? (
          <p className="text-sm text-ink-muted">No site visits scheduled yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {siteVisits.map((visit) => {
              const prop = properties.find((p) => p.id === visit.propertyId);
              return (
                <div
                  key={visit.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {prop?.title ?? "Property Visit"}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {visit.date} · {visit.timeSlot}
                    </p>
                  </div>
                  <Badge variant="success" className="self-start sm:self-center capitalize">
                    {visit.status}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

