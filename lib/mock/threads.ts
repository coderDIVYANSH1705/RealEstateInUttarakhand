import type { ChatThread, NotificationItem, SavedSearch } from "@/types";
import { APP_NAME } from "@/lib/config";

export const SEED_SAVED_SEARCHES: SavedSearch[] = [
  {
    id: "search-1",
    name: "Indiranagar / Koramangala 3+ BHK",
    summary: "Bengaluru · 3-4 BHK · ₹1 Cr – ₹2.2 Cr · Ready",
    filters: {
      city: "Bengaluru",
      bhk: 3,
      maxPrice: 22000000,
      possession: "ready",
    },
    newMatchesCount: 2,
    lastChecked: "2026-12-03T07:30:00Z",
  },
  {
    id: "search-2",
    name: "Dehradun Foothills Villas",
    summary: "Dehradun · Villa / Independent House · Under ₹2 Cr",
    filters: {
      city: "Dehradun",
      category: "villa",
      maxPrice: 20000000,
    },
    newMatchesCount: 1,
    lastChecked: "2026-12-02T18:00:00Z",
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "94% Match Found in Indiranagar",
    message: "The Canopy Residences dropped 4% in price and matches 5 of your must-haves.",
    type: "price_drop",
    read: false,
    createdAt: "2026-12-03T07:45:00Z",
    link: "/properties/prop-1",
  },
  {
    id: "notif-2",
    title: "2 New Saved Search Matches",
    message: "Your alert 'Indiranagar / Koramangala 3+ BHK' has fresh verified homes.",
    type: "match",
    read: false,
    createdAt: "2026-12-03T06:20:00Z",
    link: "/saved",
  },
  {
    id: "notif-3",
    title: "Seller Replied: Vikramaditya Mehta",
    message: "Shared society floor plan and weekend visit slots for Saturday morning.",
    type: "inquiry",
    read: true,
    createdAt: "2026-12-02T16:10:00Z",
    link: "/messages",
  },
];

export const SEED_THREADS: ChatThread[] = [
  {
    id: "thread-1",
    propertyId: "prop-1",
    buyerId: "buyer-demo",
    buyerName: "Aarav Sharma",
    sellerId: "seller-1",
    sellerName: "Vikramaditya Mehta",
    lastMessageAt: "2026-12-03T06:40:00Z",
    unreadCount: 1,
    messages: [
      {
        id: "msg-1",
        senderId: "buyer-demo",
        senderRole: "buyer",
        text: `Hi Vikramaditya! ${APP_NAME} matched me 96% with The Canopy Residences. Are the two EV bays side-by-side?`,
        createdAt: "2026-12-02T18:10:00Z",
      },
      {
        id: "msg-2",
        senderId: "seller-1",
        senderRole: "seller",
        text: "Hello Aarav! Yes, both covered bays are adjacent on Basement-1 near the passenger lift, with a 7.4kW EV junction box already installed. Would you like to tour it this Saturday at 11 AM?",
        createdAt: "2026-12-03T06:40:00Z",
      },
    ],
  },
  {
    id: "thread-2",
    propertyId: "prop-2",
    buyerId: "buyer-demo",
    buyerName: "Aarav Sharma",
    sellerId: "seller-1",
    sellerName: "Vikramaditya Mehta",
    lastMessageAt: "2026-12-01T15:20:00Z",
    unreadCount: 0,
    messages: [
      {
        id: "msg-3",
        senderId: "buyer-demo",
        senderRole: "buyer",
        text: "Is the Pinecrest Cedar Villa in Dehradun freehold with MDDA clearance?",
        createdAt: "2026-12-01T14:55:00Z",
      },
      {
        id: "msg-4",
        senderId: "seller-1",
        senderRole: "seller",
        text: "Yes, 100% freehold with MDDA map approval and completion certificate ready for bank finance.",
        createdAt: "2026-12-01T15:20:00Z",
      },
    ],
  },
  {
    id: "thread-3",
    propertyId: "prop-4",
    buyerId: "buyer-2",
    buyerName: "Priya Menon",
    sellerId: "seller-3",
    sellerName: "Raghavendra Rao",
    lastMessageAt: "2026-12-02T11:05:00Z",
    unreadCount: 1,
    messages: [
      {
        id: "msg-5",
        senderId: "buyer-2",
        senderRole: "buyer",
        text: "Interested in the Koramangala 4th Block independent house. Is the ₹2.15 Cr quote negotiable for an all-cash + fast closure?",
        createdAt: "2026-12-02T11:05:00Z",
      },
    ],
  },
];

