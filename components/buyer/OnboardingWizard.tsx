"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import type { BuyerPreferences, BuyerPurpose, PossessionStatus, PropertyType } from "@/types";
import {
  AMENITIES_LIST,
  CITY_LOCALITIES,
  PROPERTY_TYPES,
  SUPPORTED_CITIES,
} from "@/lib/config";
import { formatINR } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Button, Card, Chip, useToast } from "@/components/ui";

const BUDGET_PRESETS = [
  { label: "₹50L – ₹1 Cr", min: 5000000, max: 10000000 },
  { label: "₹75L – ₹2.2 Cr", min: 7500000, max: 22000000 },
  { label: "₹1.5 Cr – ₹3 Cr", min: 15000000, max: 30000000 },
  { label: "₹3 Cr – ₹6 Cr", min: 30000000, max: 60000000 },
];

export function OnboardingWizard() {
  const router = useRouter();
  const { toast } = useToast();
  const currentPrefs = useAppStore((s) => s.buyerPreferences);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const skipOnboarding = useAppStore((s) => s.skipOnboarding);

  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState<BuyerPreferences>(currentPrefs);

  const totalSteps = 4;

  const toggleItem = <T extends string | number>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const availableLocalities = prefs.cities.flatMap((city) =>
    (CITY_LOCALITIES[city] ?? []).map((loc) => ({ city, loc }))
  );

  const handleFinish = () => {
    completeOnboarding(prefs);
    toast({
      title: "Match profile ready!",
      description: "Ranked properties updated with your preferences.",
      variant: "success",
    });
    router.push("/");
  };

  const handleSkip = () => {
    skipOnboarding();
    router.push("/");
  };

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-8">
      <Card elevated className="p-5 sm:p-8">
        {/* Progress Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Step {step + 1} of {totalSteps}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-semibold text-ink-muted hover:text-ink px-2 py-1 rounded-lg cursor-pointer"
          >
            Skip for now
          </button>
        </div>

        <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden mb-6">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={false}
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {step === 0 ? (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
                    What are you looking to buy?
                  </h1>
                  <p className="text-sm text-ink-secondary mt-1">
                    Set your purpose and comfortable budget band.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-semibold text-ink block">Purpose</span>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        { value: "self_use", label: "Self-Use Home", desc: "Move in with family" },
                        { value: "investment", label: "Investment", desc: "Rental yield & appreciation" },
                      ] as { value: BuyerPurpose; label: string; desc: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPrefs({ ...prefs, purpose: opt.value })}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          prefs.purpose === opt.value
                            ? "border-primary bg-primary-soft/60 ring-1 ring-primary"
                            : "border-border-strong bg-surface hover:bg-surface-muted"
                        }`}
                      >
                        <p className="text-sm font-bold text-ink">{opt.label}</p>
                        <p className="text-xs text-ink-muted mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">Budget Range</span>
                    <span className="text-sm font-extrabold text-primary">
                      {formatINR(prefs.budgetMin)} – {formatINR(prefs.budgetMax)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_PRESETS.map((preset) => {
                      const active =
                        prefs.budgetMin === preset.min && prefs.budgetMax === preset.max;
                      return (
                        <Chip
                          key={preset.label}
                          selected={active}
                          onClick={() =>
                            setPrefs({
                              ...prefs,
                              budgetMin: preset.min,
                              budgetMax: preset.max,
                            })
                          }
                        >
                          {preset.label}
                        </Chip>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <label className="space-y-1 text-xs font-medium text-ink-secondary">
                      Min Budget: {formatINR(prefs.budgetMin)}
                      <input
                        type="range"
                        min={3000000}
                        max={40000000}
                        step={500000}
                        value={prefs.budgetMin}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setPrefs({
                            ...prefs,
                            budgetMin: val,
                            budgetMax: Math.max(val + 1000000, prefs.budgetMax),
                          });
                        }}
                        className="w-full accent-primary cursor-pointer"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-medium text-ink-secondary">
                      Max Budget: {formatINR(prefs.budgetMax)}
                      <input
                        type="range"
                        min={5000000}
                        max={60000000}
                        step={500000}
                        value={prefs.budgetMax}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setPrefs({
                            ...prefs,
                            budgetMax: val,
                            budgetMin: Math.min(prefs.budgetMin, val - 1000000),
                          });
                        }}
                        className="w-full accent-primary cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
                    Where would you love to live?
                  </h1>
                  <p className="text-sm text-ink-secondary mt-1">
                    Pick one or more cities and preferred localities.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-ink block">Cities</span>
                  <div className="flex flex-wrap gap-2">
                    {SUPPORTED_CITIES.map((city) => (
                      <Chip
                        key={city}
                        showCheck
                        selected={prefs.cities.includes(city)}
                        onClick={() =>
                          setPrefs({ ...prefs, cities: toggleItem(prefs.cities, city) })
                        }
                      >
                        {city}
                      </Chip>
                    ))}
                  </div>
                </div>

                {availableLocalities.length > 0 ? (
                  <div className="space-y-2.5">
                    <span className="text-sm font-semibold text-ink block">
                      Preferred Localities
                    </span>
                    <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                      {availableLocalities.map(({ city, loc }) => (
                        <Chip
                          key={`${city}-${loc}`}
                          compact
                          showCheck
                          selected={prefs.localities.includes(loc)}
                          onClick={() =>
                            setPrefs({
                              ...prefs,
                              localities: toggleItem(prefs.localities, loc),
                            })
                          }
                        >
                          {loc} · {city}
                        </Chip>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}

            {step === 2 ? (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
                    Property Type & Configuration
                  </h1>
                  <p className="text-sm text-ink-secondary mt-1">
                    Select the formats and BHK layouts that fit your lifestyle.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-ink block">
                    Property Types
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PROPERTY_TYPES.map((pt) => (
                      <Chip
                        key={pt.value}
                        showCheck
                        selected={prefs.propertyTypes.includes(pt.value as PropertyType)}
                        onClick={() =>
                          setPrefs({
                            ...prefs,
                            propertyTypes: toggleItem(
                              prefs.propertyTypes,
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

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-ink block">
                    BHK Options
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((bhk) => (
                      <Chip
                        key={bhk}
                        showCheck
                        selected={prefs.bhkOptions.includes(bhk)}
                        onClick={() =>
                          setPrefs({
                            ...prefs,
                            bhkOptions: toggleItem(prefs.bhkOptions, bhk),
                          })
                        }
                      >
                        {bhk === 5 ? "5+ BHK" : `${bhk} BHK`}
                      </Chip>
                    ))}
                  </div>
                </div>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
                    Possession & Must-Have Amenities
                  </h1>
                  <p className="text-sm text-ink-secondary mt-1">
                    We prioritize listings that check your non-negotiables.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-ink block">
                    Possession Timeline
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { value: "ready", label: "Ready to Move" },
                        { value: "under_construction", label: "Under Construction" },
                        { value: "any", label: "Flexible / Any" },
                      ] as { value: PossessionStatus | "any"; label: string }[]
                    ).map((opt) => (
                      <Chip
                        key={opt.value}
                        selected={prefs.possession === opt.value}
                        onClick={() => setPrefs({ ...prefs, possession: opt.value })}
                      >
                        {opt.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-ink block">
                    Must-Have Amenities
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {AMENITIES_LIST.map((amenity) => (
                      <Chip
                        key={amenity}
                        compact
                        showCheck
                        selected={prefs.amenities.includes(amenity)}
                        onClick={() =>
                          setPrefs({
                            ...prefs,
                            amenities: toggleItem(prefs.amenities, amenity),
                          })
                        }
                      >
                        {amenity}
                      </Chip>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-3 pt-8 mt-6 border-t border-border">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>
          {step < totalSteps - 1 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Next Step
            </Button>
          ) : (
            <Button
              variant="accent"
              onClick={handleFinish}
              rightIcon={<Check className="h-4 w-4" />}
            >
              See My Matches
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

