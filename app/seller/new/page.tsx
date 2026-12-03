import type { Metadata } from "next";
import { ListingWizard } from "@/components/seller/ListingWizard";

export const metadata: Metadata = {
  title: "List a Property",
};

export default function NewListingPage() {
  return <ListingWizard />;
}

