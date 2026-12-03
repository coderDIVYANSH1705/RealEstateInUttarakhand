"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  BuyerPreferences,
  BuyerProfile,
  ChatThread,
  ListingStatus,
  NotificationItem,
  Property,
  PropertyFilters,
  SavedSearch,
  SellerProfile,
  SiteVisit,
  UserRole,
  UserSession,
} from "@/types";
import { SEED_PROPERTIES } from "@/lib/mock/properties";
import {
  DEFAULT_BUYER_PREFERENCES,
  SEED_BUYERS,
  SEED_SELLERS,
} from "@/lib/mock/users";
import {
  SEED_NOTIFICATIONS,
  SEED_SAVED_SEARCHES,
  SEED_THREADS,
} from "@/lib/mock/threads";

export interface SellerListingDraft {
  editingId?: string;
  title?: string;
  type?: Property["type"];
  intent?: Property["intent"];
  city?: string;
  locality?: string;
  address?: string;
  bhk?: number;
  areaSqFt?: number;
  floor?: number;
  totalFloors?: number;
  ageYears?: number;
  furnishing?: Property["furnishing"];
  facing?: string;
  possession?: Property["possession"];
  possessionDate?: string;
  priceInr?: number;
  negotiable?: boolean;
  maintenanceMonthly?: number;
  amenities?: string[];
  images?: string[];
  description?: string;
  highlights?: string[];
}

export interface AppState {
  _hasHydrated: boolean;
  session: UserSession | null;
  theme: "light" | "dark";
  properties: Property[];
  buyerPreferences: BuyerPreferences;
  buyerProfiles: BuyerProfile[];
  sellerProfiles: SellerProfile[];
  savedIds: string[];
  dismissedIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  savedSearches: SavedSearch[];
  siteVisits: SiteVisit[];
  notifications: NotificationItem[];
  threads: ChatThread[];
  sellerDraft: SellerListingDraft | null;

  // Hydration & theme
  setHasHydrated: (state: boolean) => void;
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;

  // Auth
  loginDemo: (role: UserRole) => void;
  loginCustom: (payload: { name: string; email: string; phone: string; role: UserRole }) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
  completeOnboarding: (prefs: BuyerPreferences) => void;
  skipOnboarding: () => void;

  // Buyer actions
  updateBuyerPreferences: (prefs: Partial<BuyerPreferences>) => void;
  toggleSaveProperty: (propertyId: string) => boolean;
  dismissProperty: (propertyId: string) => void;
  resetDismissed: () => void;
  toggleCompareProperty: (propertyId: string) => { added: boolean; limitReached: boolean };
  removeCompareProperty: (propertyId: string) => void;
  recordPropertyView: (propertyId: string) => void;
  addSavedSearch: (name: string, summary: string, filters: Partial<PropertyFilters>) => void;
  removeSavedSearch: (id: string) => void;
  scheduleVisit: (visit: Omit<SiteVisit, "id" | "status" | "createdAt">) => SiteVisit;

  // Notifications & messaging
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  sendMessage: (params: {
    threadId?: string;
    propertyId: string;
    sellerId: string;
    sellerName: string;
    text: string;
  }) => string;
  markThreadRead: (threadId: string) => void;

  // Seller actions
  saveSellerDraft: (draft: SellerListingDraft | null) => void;
  publishListing: (
    listing: Omit<
      Property,
      "id" | "sellerId" | "createdAt" | "views" | "saves" | "inquiriesCount" | "verified"
    >,
    editingId?: string
  ) => Property;
  updateListingStatus: (propertyId: string, status: ListingStatus) => void;
  deleteListing: (propertyId: string) => void;

  // Demo reset
  resetDemoData: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      _hasHydrated: false,
      session: null,
      theme: "light",
      properties: SEED_PROPERTIES,
      buyerPreferences: DEFAULT_BUYER_PREFERENCES,
      buyerProfiles: SEED_BUYERS,
      sellerProfiles: SEED_SELLERS,
      savedIds: ["prop-1", "prop-4"],
      dismissedIds: [],
      compareIds: ["prop-1", "prop-2"],
      recentlyViewedIds: ["prop-1", "prop-3", "prop-4"],
      savedSearches: SEED_SAVED_SEARCHES,
      siteVisits: [
        {
          id: "visit-1",
          propertyId: "prop-1",
          buyerId: "buyer-demo",
          sellerId: "seller-1",
          date: "2026-12-06",
          timeSlot: "11:00 AM - 12:00 PM",
          notes: "Looking forward to checking natural light and EV bay access.",
          status: "confirmed",
          createdAt: "2026-12-02T14:00:00Z",
        },
      ],
      notifications: SEED_NOTIFICATIONS,
      threads: SEED_THREADS,
      sellerDraft: null,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),

      loginDemo: (role) => {
        if (role === "buyer") {
          set({
            session: {
              id: "buyer-demo",
              name: "Aarav Sharma",
              email: "aarav.sharma@proptech.demo",
              phone: "+91 98451 11220",
              role: "buyer",
              avatar: SEED_BUYERS[0].avatar,
              onboardingCompleted: true,
              isDemo: true,
            },
          });
        } else {
          set({
            session: {
              id: "seller-1",
              name: "Vikramaditya Mehta",
              email: "vikram.mehta@proptech.demo",
              phone: "+91 98450 21490",
              role: "seller",
              avatar: SEED_SELLERS[0].avatar,
              onboardingCompleted: true,
              isDemo: true,
            },
          });
        }
      },

      loginCustom: ({ name, email, phone, role }) =>
        set({
          session: {
            id: role === "seller" ? "seller-1" : "buyer-demo",
            name: name.trim() || (role === "seller" ? "Vikramaditya Mehta" : "Aarav Sharma"),
            email: email.trim() || "user@proptech.in",
            phone: phone.trim() || "+91 98000 00000",
            role,
            avatar: role === "seller" ? SEED_SELLERS[0].avatar : SEED_BUYERS[0].avatar,
            onboardingCompleted: role === "seller",
            isDemo: false,
          },
        }),

      switchRole: (role) => {
        const current = get().session;
        if (!current) {
          get().loginDemo(role);
          return;
        }
        set({
          session: {
            ...current,
            id: role === "seller" ? "seller-1" : "buyer-demo",
            name:
              current.isDemo
                ? role === "seller"
                  ? "Vikramaditya Mehta"
                  : "Aarav Sharma"
                : current.name,
            avatar: role === "seller" ? SEED_SELLERS[0].avatar : SEED_BUYERS[0].avatar,
            role,
            onboardingCompleted: true,
          },
        });
      },

      logout: () => set({ session: null }),

      completeOnboarding: (prefs) =>
        set((state) => ({
          buyerPreferences: prefs,
          session: state.session
            ? { ...state.session, onboardingCompleted: true }
            : null,
        })),

      skipOnboarding: () =>
        set((state) => ({
          session: state.session
            ? { ...state.session, onboardingCompleted: true }
            : null,
        })),

      updateBuyerPreferences: (prefs) =>
        set((state) => ({
          buyerPreferences: { ...state.buyerPreferences, ...prefs },
        })),

      toggleSaveProperty: (propertyId) => {
        const currentSaved = get().savedIds;
        const exists = currentSaved.includes(propertyId);
        const nextSaved = exists
          ? currentSaved.filter((id) => id !== propertyId)
          : [propertyId, ...currentSaved];

        set((state) => ({
          savedIds: nextSaved,
          properties: state.properties.map((p) =>
            p.id === propertyId
              ? { ...p, saves: Math.max(0, p.saves + (exists ? -1 : 1)) }
              : p
          ),
        }));
        return !exists;
      },

      dismissProperty: (propertyId) =>
        set((state) => ({
          dismissedIds: state.dismissedIds.includes(propertyId)
            ? state.dismissedIds
            : [...state.dismissedIds, propertyId],
        })),

      resetDismissed: () => set({ dismissedIds: [] }),

      toggleCompareProperty: (propertyId) => {
        const current = get().compareIds;
        if (current.includes(propertyId)) {
          set({ compareIds: current.filter((id) => id !== propertyId) });
          return { added: false, limitReached: false };
        }
        if (current.length >= 3) {
          return { added: false, limitReached: true };
        }
        set({ compareIds: [...current, propertyId] });
        return { added: true, limitReached: false };
      },

      removeCompareProperty: (propertyId) =>
        set((state) => ({
          compareIds: state.compareIds.filter((id) => id !== propertyId),
        })),

      recordPropertyView: (propertyId) =>
        set((state) => {
          const nextRecent = [
            propertyId,
            ...state.recentlyViewedIds.filter((id) => id !== propertyId),
          ].slice(0, 10);
          return {
            recentlyViewedIds: nextRecent,
            properties: state.properties.map((p) =>
              p.id === propertyId ? { ...p, views: p.views + 1 } : p
            ),
          };
        }),

      addSavedSearch: (name, summary, filters) =>
        set((state) => ({
          savedSearches: [
            {
              id: `search-${Date.now()}`,
              name,
              summary,
              filters,
              newMatchesCount: Math.floor(Math.random() * 3) + 1,
              lastChecked: new Date().toISOString(),
            },
            ...state.savedSearches,
          ],
        })),

      removeSavedSearch: (id) =>
        set((state) => ({
          savedSearches: state.savedSearches.filter((s) => s.id !== id),
        })),

      scheduleVisit: (visit) => {
        const created: SiteVisit = {
          ...visit,
          id: `visit-${Date.now()}`,
          status: "confirmed",
          createdAt: new Date().toISOString(),
        };
        const prop = get().properties.find((p) => p.id === visit.propertyId);
        set((state) => ({
          siteVisits: [created, ...state.siteVisits],
          properties: state.properties.map((p) =>
            p.id === visit.propertyId
              ? { ...p, inquiriesCount: p.inquiriesCount + 1 }
              : p
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: "Site Visit Scheduled",
              message: `${prop?.title ?? "Property"} visit confirmed for ${visit.date} (${visit.timeSlot}).`,
              type: "visit",
              read: false,
              createdAt: new Date().toISOString(),
              link: `/properties/${visit.propertyId}`,
            },
            ...state.notifications,
          ],
        }));
        return created;
      },

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      sendMessage: ({ threadId, propertyId, sellerId, sellerName, text }) => {
        const session = get().session;
        const senderRole: UserRole = session?.role ?? "buyer";
        const senderId = session?.id ?? "buyer-demo";
        const buyerId = senderRole === "buyer" ? senderId : "buyer-demo";
        const buyerName = senderRole === "buyer" ? session?.name ?? "Aarav Sharma" : "Aarav Sharma";
        const now = new Date().toISOString();

        const existing = threadId
          ? get().threads.find((t) => t.id === threadId)
          : get().threads.find(
              (t) => t.propertyId === propertyId && t.sellerId === sellerId
            );

        const newMessage = {
          id: `msg-${Date.now()}`,
          senderId,
          senderRole,
          text,
          createdAt: now,
        };

        if (existing) {
          set((state) => ({
            threads: state.threads.map((t) =>
              t.id === existing.id
                ? {
                    ...t,
                    lastMessageAt: now,
                    messages: [...t.messages, newMessage],
                  }
                : t
            ),
          }));
          return existing.id;
        }

        const newThreadId = `thread-${Date.now()}`;
        const createdThread: ChatThread = {
          id: newThreadId,
          propertyId,
          buyerId,
          buyerName,
          sellerId,
          sellerName,
          lastMessageAt: now,
          unreadCount: 0,
          messages: [newMessage],
        };

        set((state) => ({
          threads: [createdThread, ...state.threads],
          properties: state.properties.map((p) =>
            p.id === propertyId
              ? { ...p, inquiriesCount: p.inquiriesCount + 1 }
              : p
          ),
        }));
        return newThreadId;
      },

      markThreadRead: (threadId) =>
        set((state) => ({
          threads: state.threads.map((t) =>
            t.id === threadId ? { ...t, unreadCount: 0 } : t
          ),
        })),

      saveSellerDraft: (draft) => set({ sellerDraft: draft }),

      publishListing: (listing, editingId) => {
        const now = new Date().toISOString();
        const sellerId = get().session?.id || "seller-1";

        if (editingId) {
          let updatedProp: Property | undefined;
          set((state) => ({
            properties: state.properties.map((p) => {
              if (p.id === editingId) {
                updatedProp = { ...p, ...listing };
                return updatedProp;
              }
              return p;
            }),
            sellerDraft: null,
          }));
          if (updatedProp) return updatedProp;
        }

        const created: Property = {
          ...listing,
          id: `prop-${Date.now()}`,
          sellerId,
          createdAt: now,
          views: 1,
          saves: 0,
          inquiriesCount: 0,
          verified: true,
        };

        set((state) => ({
          properties: [created, ...state.properties],
          sellerDraft: null,
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: "Listing Published",
              message: `${created.title} is now ${created.status === "live" ? "live and matching buyers" : "saved"}.`,
              type: "match",
              read: false,
              createdAt: now,
              link: `/properties/${created.id}`,
            },
            ...state.notifications,
          ],
        }));
        return created;
      },

      updateListingStatus: (propertyId, status) =>
        set((state) => ({
          properties: state.properties.map((p) =>
            p.id === propertyId ? { ...p, status } : p
          ),
        })),

      deleteListing: (propertyId) =>
        set((state) => ({
          properties: state.properties.filter((p) => p.id !== propertyId),
        })),

      resetDemoData: () =>
        set({
          properties: SEED_PROPERTIES,
          buyerPreferences: DEFAULT_BUYER_PREFERENCES,
          buyerProfiles: SEED_BUYERS,
          sellerProfiles: SEED_SELLERS,
          savedIds: ["prop-1", "prop-4"],
          dismissedIds: [],
          compareIds: ["prop-1", "prop-2"],
          recentlyViewedIds: ["prop-1", "prop-3", "prop-4"],
          savedSearches: SEED_SAVED_SEARCHES,
          notifications: SEED_NOTIFICATIONS,
          threads: SEED_THREADS,
          sellerDraft: null,
        }),
    }),
    {
      name: "proptech-storage-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

