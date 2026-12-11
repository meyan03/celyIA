import { NextResponse } from "next/server";
import { z } from "zod";
import { OCCASIONS } from "@/lib/constants";
import { genererTenues, IAError } from "@/lib/ia";
import { getMeteo } from "@/lib/meteo";
import { rateLimit } from "@/lib/rate-limit";
import { getUser } from "@/lib/supabase/server";
import type { Item, Profile } from "@/lib/types";

const Body = z.object({
  occasion: z.enum(OCCASIONS.map((o) => o.id) as [string, ...string[]]),
  jour: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  precision: z.string().max(300).optional(),
});

export async function POST(request: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  if (!rateLimit(`tenues:${user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: "Tu as demandé beaucoup de tenues d'un coup. Patiente une minute." }, { status: 429 });
  }

  const [{ data: profile }, { data: items }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single<Profile>(),
    supabase.from("items").select("*").order("created_at"),
  ]);
  const dressing = (items ?? []) as Item[];
  if (dressing.length < 3) {
    return NextResponse.json({ tenues: [], message: "Ajoute au moins 3 pièces (un haut, un bas et des chaussures) pour que Cely IA compose tes tenues." });
  }

  const { occasion, jour, precision } = parsed.data;
  const meteo = await getMeteo(profile?.ville || "Paris", jour);
  const label = OCCASIONS.find((o) => o.id === occasion)!.label;

  try {
    const result = await genererTenues({ items: dressing, profil: profile?.style_profile ?? {}, occasion: label, meteo, precision });
    return NextResponse.json({ ...result, meteo });
  } catch (e) {
    console.error("tenues", e);
    const message = e instanceof IAError ? e.message : "Cely IA est indisponible pour le moment. Réessaie dans un instant.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
