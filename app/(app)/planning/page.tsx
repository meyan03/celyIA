import type { Metadata } from "next";
import { getItems, getOutfits, isoDay, requireSession } from "@/lib/data";
import { Planning } from "./Planning";

export const metadata: Metadata = { title: "Planning" };

export default async function Page() {
  const { supabase } = await requireSession();
  const today = isoDay();
  const base = new Date(`${today}T12:00:00`);
  const end = new Date(base);
  end.setDate(base.getDate() + 6);
  const { data: rows } = await supabase
    .from("planning")
    .select("id, jour, outfit_id, porte")
    .gte("jour", today)
    .lte("jour", end.toISOString().slice(0, 10));
  const planning = rows ?? [];
  const [outfits, items] = await Promise.all([getOutfits(supabase, { ids: planning.map((p) => p.outfit_id) }), getItems(supabase)]);
  return <Planning today={today} planning={planning} outfits={outfits} items={items} />;
}
