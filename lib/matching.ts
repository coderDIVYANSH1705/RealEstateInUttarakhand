import type {
  BuyerPreferences,
  BuyerProfile,
  BuyerWithMatch,
  MatchLabel,
  MatchResult,
  Property,
  PropertyWithMatch,
} from "@/types";

const WEIGHTS = {
  budget: 30,
  location: 25,
  propertyType: 15,
  bhk: 10,
  amenities: 12,
  possession: 8,
} as const;

export function getMatchLabel(score: number): MatchLabel {
  if (score >= 85) return "Perfect match";
  if (score >= 70) return "Great match";
  if (score >= 55) return "Good match";
  return "Fair match";
}

/**
 * Pure deterministic scoring function evaluating how well a property fits a buyer's preferences.
 * Total max score = 100.
 */
export function scorePropertyForBuyer(
  property: Property,
  prefs: BuyerPreferences
): MatchResult {
  const reasons: string[] = [];

  // 1. Budget fit (30 pts)
  let budgetScore = 0;
  if (property.intent !== prefs.intent) {
    budgetScore = 0;
  } else if (property.priceInr >= prefs.budgetMin && property.priceInr <= prefs.budgetMax) {
    budgetScore = WEIGHTS.budget;
    reasons.push("Within budget");
  } else if (property.priceInr < prefs.budgetMin) {
    const underRatio = (prefs.budgetMin - property.priceInr) / Math.max(prefs.budgetMin, 1);
    budgetScore = underRatio <= 0.25 ? 26 : 20;
    reasons.push("Under your budget");
  } else {
    const overRatio = (property.priceInr - prefs.budgetMax) / Math.max(prefs.budgetMax, 1);
    if (overRatio <= 0.08) {
      budgetScore = 22;
      reasons.push("Slightly above budget");
    } else if (overRatio <= 0.18) {
      budgetScore = 13;
    } else if (overRatio <= 0.3) {
      budgetScore = 5;
    }
  }

  // 2. Location fit: city + locality (25 pts)
  let locationScore = 0;
  const normalizedCities = prefs.cities.map((c) => c.toLowerCase());
  const normalizedLocalities = prefs.localities.map((l) => l.toLowerCase());
  const cityMatch =
    normalizedCities.length === 0 ||
    normalizedCities.includes(property.city.toLowerCase());
  const localityMatch = normalizedLocalities.includes(property.locality.toLowerCase());

  if (localityMatch && cityMatch) {
    locationScore = WEIGHTS.location;
    reasons.push(`Preferred locality (${property.locality})`);
  } else if (cityMatch) {
    locationScore = normalizedLocalities.length > 0 ? 18 : 23;
    reasons.push(`In ${property.city}`);
  } else if (localityMatch) {
    locationScore = 16;
  }

  // 3. Property type fit (15 pts)
  let propertyTypeScore = 0;
  if (prefs.propertyTypes.length === 0 || prefs.propertyTypes.includes(property.type)) {
    propertyTypeScore = WEIGHTS.propertyType;
    const typeLabel =
      property.type === "independent_house"
        ? "Independent House"
        : property.type.charAt(0).toUpperCase() + property.type.slice(1);
    reasons.push(`Matches ${typeLabel}`);
  }

  // 4. BHK fit (10 pts)
  let bhkScore = 0;
  if (property.type === "plot" || property.type === "commercial") {
    // Non-BHK asset types receive full BHK weight if that property type is sought
    bhkScore = propertyTypeScore > 0 ? WEIGHTS.bhk : 5;
  } else if (prefs.bhkOptions.length === 0 || prefs.bhkOptions.includes(property.bhk)) {
    bhkScore = WEIGHTS.bhk;
    reasons.push(`${property.bhk} BHK layout`);
  } else {
    const minDiff = Math.min(...prefs.bhkOptions.map((b) => Math.abs(b - property.bhk)));
    if (minDiff === 1) {
      bhkScore = 5;
    }
  }

  // 5. Amenities overlap (12 pts)
  let amenitiesScore = 0;
  if (prefs.amenities.length === 0) {
    amenitiesScore = WEIGHTS.amenities;
  } else {
    const propertyAmenitiesSet = new Set(property.amenities.map((a) => a.toLowerCase()));
    const matchedAmenities = prefs.amenities.filter((a) =>
      propertyAmenitiesSet.has(a.toLowerCase())
    );
    const ratio = matchedAmenities.length / prefs.amenities.length;
    amenitiesScore = Math.round(ratio * WEIGHTS.amenities);
    if (matchedAmenities.length > 0) {
      reasons.push(
        `${matchedAmenities.length} of ${prefs.amenities.length} must-have amenities`
      );
    }
  }

  // 6. Possession timeline (8 pts)
  let possessionScore = 0;
  if (prefs.possession === "any" || property.possession === prefs.possession) {
    possessionScore = WEIGHTS.possession;
    if (property.possession === "ready") {
      reasons.push("Ready to move");
    }
  } else {
    possessionScore = 3;
  }

  // Bonus context tag if verified or price drop
  if (property.priceDropPercent && property.priceDropPercent > 0 && reasons.length < 4) {
    reasons.push(`${property.priceDropPercent}% price drop`);
  }

  const rawTotal =
    budgetScore +
    locationScore +
    propertyTypeScore +
    bhkScore +
    amenitiesScore +
    possessionScore;

  const score = Math.max(0, Math.min(100, Math.round(rawTotal)));

  return {
    score,
    label: getMatchLabel(score),
    reasons: reasons.slice(0, 4),
    breakdown: {
      budget: budgetScore,
      location: locationScore,
      propertyType: propertyTypeScore,
      bhk: bhkScore,
      amenities: amenitiesScore,
      possession: possessionScore,
    },
  };
}

/**
 * Pure deterministic scoring function evaluating how well a buyer matches a seller's property.
 */
export function scoreBuyerForProperty(
  buyer: BuyerProfile,
  property: Property
): MatchResult {
  return scorePropertyForBuyer(property, buyer.preferences);
}

export function rankPropertiesForBuyer(
  properties: Property[],
  prefs: BuyerPreferences
): PropertyWithMatch[] {
  return properties
    .filter((p) => p.status === "live")
    .map((property) => ({
      property,
      match: scorePropertyForBuyer(property, prefs),
    }))
    .sort((a, b) => b.match.score - a.match.score);
}

export function rankBuyersForProperty(
  buyers: BuyerProfile[],
  property: Property
): BuyerWithMatch[] {
  return buyers
    .map((buyer) => ({
      buyer,
      match: scoreBuyerForProperty(buyer, property),
    }))
    .sort((a, b) => b.match.score - a.match.score);
}

