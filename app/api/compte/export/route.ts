import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";

// Export de toutes les données de l'utilisateur (droit à la portabilité, RGPD).
export async function GET() {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

  const [profile, items, outfits, planning] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("items").select("*"),
    supabase.from("outfits").select("*"),
    supabase.from("planning").select("*"),
  ]);
  const paths = (items.data ?? []).map((i) => i.photo_path).filter(Boolean) as string[];
  const { data: urls } = paths.length ? await supabase.storage.from("vetements").createSignedUrls(paths, 7 * 86400) : { data: [] };

  const body = {
    exporte_le: new Date().toISOString(),
    compte: { email: user.email, cree_le: user.created_at },
    profil: profile.data,
    vetements: items.data,
    tenues: outfits.data,
    planning: planning.data,
    photos: (urls ?? []).map((u) => ({ chemin: u.path, lien_valable_7_jours: u.signedUrl })),
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="cely-ia-mes-donnees.json"`,
      "Cache-Control": "no-store",
    },
  });
}
