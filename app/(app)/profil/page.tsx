import type { Metadata } from "next";
import { countItems, requireSession } from "@/lib/data";
import { Profil } from "./Profil";

export const metadata: Metadata = { title: "Profil" };

export default async function Page() {
  const { supabase, user, profile } = await requireSession();
  const [count, { count: favoris }, { count: tenues }] = await Promise.all([
    countItems(supabase),
    supabase.from("outfits").select("id", { count: "exact", head: true }).eq("favori", true),
    supabase.from("outfits").select("id", { count: "exact", head: true }),
  ]);
  return <Profil profile={profile} email={user.email ?? ""} stats={{ pieces: count, favoris: favoris ?? 0, tenues: tenues ?? 0 }} />;
}
