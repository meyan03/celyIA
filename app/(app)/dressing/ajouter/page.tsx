import type { Metadata } from "next";
import { countItems, requireSession } from "@/lib/data";
import { Ajouter } from "./Ajouter";

export const metadata: Metadata = { title: "Ajouter un vêtement" };

export default async function Page() {
  const { supabase, user, profile } = await requireSession();
  const count = await countItems(supabase);
  return <Ajouter userId={user.id} consent={profile.consentement_ia} count={count} premium={profile.is_premium} />;
}
