import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AuthPage() {
  return <AuthScreen />;
}

