import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/buyer/OnboardingWizard";

export const metadata: Metadata = {
  title: "Tune Your Preferences",
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}

