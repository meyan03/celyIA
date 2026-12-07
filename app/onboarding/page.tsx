import type { Metadata } from "next";
import { requireSession } from "@/lib/data";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: "Ton style" };

export default async function Page() {
  const { profile } = await requireSession();
  return <Onboarding profile={profile} />;
}
