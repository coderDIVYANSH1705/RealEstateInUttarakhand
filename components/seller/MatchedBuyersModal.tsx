"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, MessageCircle, Users } from "lucide-react";
import type { BuyerWithMatch, Property } from "@/types";
import { APP_NAME } from "@/lib/config";
import { fetchMatchedBuyersForProperty } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import {
  Badge,
  Button,
  EmptyState,
  Modal,
  ScoreRing,
  Skeleton,
  useToast,
} from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";

interface MatchedBuyersModalProps {
  property: Property | null;
  onClose: () => void;
}

export function MatchedBuyersModal({
  property,
  onClose,
}: MatchedBuyersModalProps) {
  const router = useRouter();
  const { toast } = useToast();
  const sendMessage = useAppStore((s) => s.sendMessage);
  const session = useAppStore((s) => s.session);

  const [buyers, setBuyers] = useState<BuyerWithMatch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!property) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await fetchMatchedBuyersForProperty(property.id);
      if (active) {
        setBuyers(res);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [property]);

  const handleMessageBuyer = (item: BuyerWithMatch) => {
    if (!property) return;
    const threadId = sendMessage({
      propertyId: property.id,
      sellerId: property.sellerId,
      sellerName: session?.name ?? "Vikramaditya Mehta",
      text: `Hi ${item.buyer.name.split(" ")[0]}! ${APP_NAME} matched your requirements (${item.match.score}%) with "${property.title}" in ${property.locality}. Would you like a private walkthrough?`,
    });
    toast({
      title: `Conversation started with ${item.buyer.name}`,
      variant: "success",
    });
    onClose();
    router.push(`/messages?thread=${threadId}`);
  };

  return (
    <Modal
      open={Boolean(property)}
      onClose={onClose}
      desktopSidePanel
      title="Matched Buyers"
      subtitle={property ? `${property.title} · ${property.locality}` : undefined}
    >
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : buyers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No matched buyers yet"
          description="Adding more amenities and photos expands buyer matches."
        />
      ) : (
        <div className="space-y-3">
          {buyers.map((item) => (
            <div
              key={item.buyer.id}
              className="rounded-2xl border border-border bg-surface p-3.5 space-y-2.5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden bg-surface-muted shrink-0">
                    <PropertyImage
                      src={item.buyer.avatar}
                      alt={item.buyer.name}
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-bold text-ink truncate">
                        {item.buyer.name}
                      </p>
                      {item.buyer.verified ? (
                        <BadgeCheck className="h-4 w-4 text-success shrink-0" />
                      ) : null}
                    </div>
                    <p className="text-xs text-ink-muted">
                      Budget {formatINR(item.buyer.preferences.budgetMin)} –{" "}
                      {formatINR(item.buyer.preferences.budgetMax)}
                    </p>
                  </div>
                </div>
                <ScoreRing score={item.match.score} size={50} strokeWidth={4} />
              </div>

              <p className="text-xs text-ink-secondary">{item.buyer.bio}</p>

              <div className="flex flex-wrap gap-1">
                {item.match.reasons.map((r) => (
                  <Badge key={r} variant="primary" className="text-[11px]">
                    {r}
                  </Badge>
                ))}
              </div>

              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => handleMessageBuyer(item)}
                leftIcon={<MessageCircle className="h-3.5 w-3.5" />}
              >
                Reach Out to {item.buyer.name.split(" ")[0]}
              </Button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

