"use client";

import React, { useState } from "react";
import { Calendar, Clock } from "lucide-react";
import type { Property } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { Button, Chip, Input, Modal, Textarea, useToast } from "@/components/ui";

const TIME_SLOTS = [
  "10:00 AM - 11:00 AM",
  "11:30 AM - 12:30 PM",
  "03:00 PM - 04:00 PM",
  "05:00 PM - 06:00 PM",
];

interface ScheduleVisitModalProps {
  open: boolean;
  onClose: () => void;
  property: Property;
}

export function ScheduleVisitModal({
  open,
  onClose,
  property,
}: ScheduleVisitModalProps) {
  const { toast } = useToast();
  const session = useAppStore((s) => s.session);
  const scheduleVisit = useAppStore((s) => s.scheduleVisit);

  const [minDate, setMinDate] = useState("2026-12-04");
  const [date, setDate] = useState("2026-12-04");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setMinDate(tomorrow);
    setDate(tomorrow);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 340));
    scheduleVisit({
      propertyId: property.id,
      buyerId: session?.id ?? "buyer-demo",
      sellerId: property.sellerId,
      date,
      timeSlot,
      notes: notes.trim() || undefined,
    });
    setSubmitting(false);
    toast({
      title: "Site Visit Confirmed",
      description: `Scheduled for ${date} (${timeSlot}).`,
      variant: "success",
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule a Site Visit"
      subtitle={`${property.title} · ${property.locality}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Preferred Date"
          type="date"
          min={minDate}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          leftIcon={<Calendar className="h-4 w-4" />}
          required
        />

        <div className="space-y-2">
          <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
            <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
            Select Time Slot
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TIME_SLOTS.map((slot) => (
              <Chip
                key={slot}
                selected={timeSlot === slot}
                onClick={() => setTimeSlot(slot)}
                className="w-full"
              >
                {slot}
              </Chip>
            ))}
          </div>
        </div>

        <Textarea
          label="Questions or Notes for Seller (Optional)"
          placeholder="e.g., Would like to check parking bay dimensions and society OC documents."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting} className="flex-1">
            Confirm Visit
          </Button>
        </div>
      </form>
    </Modal>
  );
}

