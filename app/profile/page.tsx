import type { Metadata } from "next";
import { ProfileView } from "@/components/buyer/ProfileView";

export const metadata: Metadata = {
  title: "Profile & Preferences",
};

export default function ProfilePage() {
  return <ProfileView />;
}

