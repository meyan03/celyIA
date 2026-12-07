import { NextResponse } from "next/server";
import { z } from "zod";
import { analyserVetement, IAError } from "@/lib/ia";
import { rateLimit } from "@/lib/rate-limit";
import { getUser } from "@/lib/supabase/server";

const Body = z.object({ path: z.string().max(200) });
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

export async function POST(request: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  const { path } = parsed.data;

  // La photo doit être dans le dossier de l'utilisateur.
  const match = new RegExp(`^${user.id}/[a-z0-9-]+\\.(jpg|jpeg|png|webp)$`).exec(path);
  if (!match) return NextResponse.json({ error: "Photo invalide." }, { status: 400 });

  const { data: profile } = await supabase.from("profiles").select("consentement_ia").eq("id", user.id).single();
  if (!profile?.consentement_ia) {
    return NextResponse.json({ error: "Active l'analyse IA des photos dans ton profil pour utiliser la reconnaissance automatique." }, { status: 403 });
  }
  if (!rateLimit(`analyse:${user.id}`, 20, 60_000)) {
    return NextResponse.json({ error: "Trop d'analyses en peu de temps. Patiente une minute." }, { status: 429 });
  }

  const { data: file, error } = await supabase.storage.from("vetements").download(path);
  if (error || !file) return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Photo trop lourde (5 Mo maximum)." }, { status: 413 });

  try {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const analyse = await analyserVetement(base64, TYPES[match[1] as keyof typeof TYPES]);
    return NextResponse.json({ analyse });
  } catch (e) {
    console.error("analyse", e);
    const message = e instanceof IAError ? e.message : "L'analyse est indisponible pour le moment. Tu peux renseigner la pièce à la main.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
