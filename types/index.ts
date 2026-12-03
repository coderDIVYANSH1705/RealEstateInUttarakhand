export type UserRole = "buyer" | "seller";

export type PropertyType =
  | "apartment"
  | "villa"
  | "plot"
  | "independent_house"
  | "commercial";

export type ListingIntent = "sale" | "rent";

export type PossessionStatus = "ready" | "under_construction";

export type FurnishingStatus = "unfurnished" | "semi_furnished" | "furnished";

export type ListingStatus = "draft" | "live" | "under_review" | "sold";

export type BuyerPurpose = "self_use" | "investment";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string;
  onboardingCompleted: boolean;
  isDemo?: boolean;
}

export interface Property {
  id: string;
  sellerId: string;
  title: string;
  type: PropertyType;
  intent: ListingIntent;
  status: ListingStatus;
  city: string;
  locality: string;
  address: string;
  bhk: number; // 0 for plot / commercial
  areaSqFt: number;
  priceInr: number;
  pricePerSqFt: number;
  priceDropPercent?: number;
  negotiable: boolean;
  maintenanceMonthly: number;
  floor: number;
  totalFloors: number;
  ageYears: number;
  furnishing: FurnishingStatus;
  facing: string;
  possession: PossessionStatus;
  possessionDate?: string;
  amenities: string[];
  images: string[];
  description: string;
  highlights: string[];
  coordinates: { lat: number; lng: number };
  verified: boolean;
  createdAt: string;
  views: number;
  saves: number;
  inquiriesCount: number;
}

export interface BuyerPreferences {
  budgetMin: number;
  budgetMax: number;
  cities: string[];
  localities: string[];
  propertyTypes: PropertyType[];
  bhkOptions: number[];
  possession: PossessionStatus | "any";
  amenities: string[];
  purpose: BuyerPurpose;
  intent: ListingIntent;
}

export interface BuyerProfile {
  id: string;
  name: string;
  avatar: string;
  city: string;
  bio: string;
  verified: boolean;
  preferences: BuyerPreferences;
  createdAt: string;
}

export interface SellerProfile {
  id: string;
  name: string;
  agencyName?: string;
  avatar: string;
  verified: boolean;
  phone: string;
  responseRate: number;
  responseTime: string;
  memberSince: string;
  totalListings: number;
}

export type MatchLabel = "Perfect match" | "Great match" | "Good match" | "Fair match";

export interface MatchBreakdown {
  budget: number;
  location: number;
  propertyType: number;
  bhk: number;
  amenities: number;
  possession: number;
}

export interface MatchResult {
  score: number;
  label: MatchLabel;
  reasons: string[];
  breakdown: MatchBreakdown;
}

export interface PropertyWithMatch {
  property: Property;
  match: MatchResult;
}

export interface BuyerWithMatch {
  buyer: BuyerProfile;
  match: MatchResult;
}

export interface PropertyFilters {
  query: string;
  category: "all" | PropertyType;
  city: string;
  locality: string;
  minPrice: number;
  maxPrice: number;
  bhk: number | null;
  furnishing: FurnishingStatus | "all";
  possession: PossessionStatus | "all";
  amenities: string[];
  sortBy: "relevance" | "price_asc" | "price_desc" | "newest";
}

export interface SavedSearch {
  id: string;
  name: string;
  summary: string;
  filters: Partial<PropertyFilters>;
  newMatchesCount: number;
  lastChecked: string;
}

export interface SiteVisit {
  id: string;
  propertyId: string;
  buyerId: string;
  sellerId: string;
  date: string;
  timeSlot: string;
  notes?: string;
  status: "pending" | "confirmed";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "match" | "price_drop" | "visit" | "inquiry";
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  propertyId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  lastMessageAt: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  quickReplies?: string[];
  suggestedPropertyIds?: string[];
}

