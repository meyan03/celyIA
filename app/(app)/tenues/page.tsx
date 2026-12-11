import type { Metadata } from "next";
import { getItems, isoDay, requireSession } from "@/lib/data";
import { Tenues } from "./Tenues";

export const metadata: Metadata = { title: "Tenues pour toi" };

export default async function Page({ searchParams }: { searchParams: Promise<{ occasion?: string; jour?: string }> }) {
  const { supabase } = await requireSession();
  const items = await getItems(supabase);
  const sp = await searchParams;
  return <Tenues items={items} today={isoDay()} initialOccasion={sp.occasion} initialJour={sp.jour} />;
}
