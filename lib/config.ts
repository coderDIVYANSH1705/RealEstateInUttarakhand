export const APP_NAME = "PropTech";
export const APP_TAGLINE = "Smart real estate matchmaking for buyers & sellers";
export const APP_DESCRIPTION =
  "Two-sided real estate matchmaking platform connecting verified buyers and sellers with transparent match scores.";

export const BRAND_COLORS = {
  themeLight: "#1E2952",
  themeDark: "#0B1120",
} as const;

export const SUPPORTED_CITIES = [
  "Bengaluru",
  "Mumbai",
  "Pune",
  "Gurugram",
  "Hyderabad",
  "Dehradun",
  "Noida",
  "Goa",
] as const;

export const CITY_LOCALITIES: Record<string, string[]> = {
  Bengaluru: ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout", "Jayanagar", "Hebbal"],
  Mumbai: ["Bandra West", "Powai", "Worli", "Andheri West", "Lower Parel", "Thane West"],
  Pune: ["Koregaon Park", "Baner", "Kharadi", "Viman Nagar", "Wakad", "Kalyani Nagar"],
  Gurugram: ["DLF Phase 4", "Golf Course Road", "Sohna Road", "Cyber City", "Sector 56"],
  Hyderabad: ["Jubilee Hills", "Gachibowli", "Banjara Hills", "Kondapur", "Kokapet"],
  Dehradun: ["Rajpur Road", "Vasant Vihar", "Jakhan", "Sahastradhara Road", "Dalanwala"],
  Noida: ["Sector 150", "Sector 44", "Sector 62", "Greater Noida West", "Sector 75"],
  Goa: ["Assagao", "Porvorim", "Candolim", "Anjuna", "Dona Paula"],
};

export const AMENITIES_LIST = [
  "24x7 Security",
  "Covered Parking",
  "Clubhouse",
  "Swimming Pool",
  "Gym & Fitness",
  "Power Backup",
  "EV Charging",
  "Children's Play Area",
  "Landscaped Garden",
  "Smart Home Locks",
  "Rainwater Harvesting",
  "Co-working Lounge",
  "Pet Friendly",
  "Vastu Compliant",
] as const;

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "villa", label: "Villa" },
  { value: "plot", label: "Plot" },
  { value: "independent_house", label: "Independent House" },
  { value: "commercial", label: "Commercial" },
] as const;

