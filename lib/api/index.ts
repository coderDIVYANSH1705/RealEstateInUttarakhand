import type {
  BuyerPreferences,
  BuyerWithMatch,
  Property,
  PropertyFilters,
  PropertyWithMatch,
} from "@/types";
import { rankBuyersForProperty, rankPropertiesForBuyer, scorePropertyForBuyer } from "@/lib/matching";
import { useAppStore } from "@/store/useAppStore";

/**
 * Simulated network latency (300ms–550ms) so loading skeletons and transitions
 * mirror a real asynchronous backend. Swap the body of each function with fetch()
 * or RPC calls when connecting a real backend.
 */
export async function simulateLatency(minMs = 300, maxMs = 520): Promise<void> {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  await new Promise((resolve) => setTimeout(resolve, delay));
}

export async function fetchMatchedProperties(
  preferences: BuyerPreferences,
  category: "all" | Property["type"] = "all"
): Promise<PropertyWithMatch[]> {
  await simulateLatency(320, 480);
  const { properties, dismissedIds } = useAppStore.getState();
  const ranked = rankPropertiesForBuyer(properties, preferences).filter(
    (item) => !dismissedIds.includes(item.property.id)
  );
  if (category === "all") return ranked;
  return ranked.filter((item) => item.property.type === category);
}

export async function fetchFilteredProperties(
  filters: PropertyFilters,
  preferences: BuyerPreferences
): Promise<PropertyWithMatch[]> {
  await simulateLatency(300, 460);
  const { properties } = useAppStore.getState();
  const q = filters.query.trim().toLowerCase();

  const filtered = properties
    .filter((p) => p.status === "live")
    .filter((p) => {
      if (filters.category !== "all" && p.type !== filters.category) return false;
      if (filters.city && filters.city !== "all" && p.city !== filters.city) return false;
      if (
        filters.locality &&
        filters.locality !== "all" &&
        p.locality !== filters.locality
      ) {
        return false;
      }
      if (p.priceInr < filters.minPrice || p.priceInr > filters.maxPrice) return false;
      if (filters.bhk !== null && p.bhk !== filters.bhk) return false;
      if (filters.furnishing !== "all" && p.furnishing !== filters.furnishing) {
        return false;
      }
      if (filters.possession !== "all" && p.possession !== filters.possession) {
        return false;
      }
      if (filters.amenities.length > 0) {
        const set = new Set(p.amenities.map((a) => a.toLowerCase()));
        if (!filters.amenities.every((a) => set.has(a.toLowerCase()))) return false;
      }
      if (q) {
        const haystack = `${p.title} ${p.city} ${p.locality} ${p.address} ${p.type}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .map((property) => ({
      property,
      match: scorePropertyForBuyer(property, preferences),
    }));

  switch (filters.sortBy) {
    case "price_asc":
      return filtered.sort((a, b) => a.property.priceInr - b.property.priceInr);
    case "price_desc":
      return filtered.sort((a, b) => b.property.priceInr - a.property.priceInr);
    case "newest":
      return filtered.sort(
        (a, b) =>
          new Date(b.property.createdAt).getTime() -
          new Date(a.property.createdAt).getTime()
      );
    case "relevance":
    default:
      return filtered.sort((a, b) => b.match.score - a.match.score);
  }
}

export async function fetchPropertyById(
  id: string,
  preferences: BuyerPreferences
): Promise<PropertyWithMatch | null> {
  await simulateLatency(280, 420);
  const { properties } = useAppStore.getState();
  const property = properties.find((p) => p.id === id);
  if (!property) return null;
  return {
    property,
    match: scorePropertyForBuyer(property, preferences),
  };
}

export async function fetchMatchedBuyersForProperty(
  propertyId: string
): Promise<BuyerWithMatch[]> {
  await simulateLatency(300, 480);
  const { properties, buyerProfiles } = useAppStore.getState();
  const property = properties.find((p) => p.id === propertyId);
  if (!property) return [];
  return rankBuyersForProperty(buyerProfiles, property);
}

