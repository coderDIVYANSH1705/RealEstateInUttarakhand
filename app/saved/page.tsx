import type { Metadata } from "next";
import { SavedView } from "@/components/buyer/SavedView";

export const metadata: Metadata = {
  title: "Saved & Activity",
};

export default function SavedPage() {
  return <SavedView />;
}

