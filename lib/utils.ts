import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats INR amounts into readable Indian numbering (e.g., ₹85 Lakh, ₹1.25 Cr, ₹45,000/mo).
 */
export function formatINR(amount: number, intent: "sale" | "rent" = "sale"): string {
  if (intent === "rent") {
    if (amount >= 100000) {
      const lakh = amount / 100000;
      return `₹${Number(lakh.toFixed(2))} L/mo`;
    }
    return `₹${amount.toLocaleString("en-IN")}/mo`;
  }

  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${Number(cr.toFixed(2))} Cr`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `₹${Number(lakh.toFixed(1))} Lakh`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatArea(sqFt: number): string {
  return `${sqFt.toLocaleString("en-IN")} sq.ft`;
}

export function formatRelativeTime(isoDate: string, nowMs: number = Date.now()): string {
  const diffMs = nowMs - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureYears: number
): { emi: number; totalInterest: number; totalPayment: number } {
  const monthlyRate = annualRatePercent / 12 / 100;
  const months = tenureYears * 12;
  if (monthlyRate <= 0 || months <= 0 || principal <= 0) {
    return { emi: 0, totalInterest: 0, totalPayment: 0 };
  }
  const factor = Math.pow(1 + monthlyRate, months);
  const emi = Math.round((principal * monthlyRate * factor) / (factor - 1));
  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;
  return { emi, totalInterest, totalPayment };
}

