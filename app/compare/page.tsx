import type { Metadata } from "next";
import { CompareTable } from "@/components/buyer/CompareTable";

export const metadata: Metadata = {
  title: "Compare Properties",
};

export default function ComparePage() {
  return <CompareTable />;
}

