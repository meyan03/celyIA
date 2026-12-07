import "server-only";
import { redirect } from "next/navigation";
import { getUser } from "./supabase/server";
import type { Item, Outfit, Profile } from "./types";

type Supa = Awaited<ReturnType<typeof getUser>>["supabase"];

/** Session obligatoire : renvoie le client, l'utilisateur et son profil. */
export async function requireSession() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/connexion");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  if (!profile) redirect("/connexion");
  return { supabase, user, profile };
}

/** Ajoute une URL signée (1 h) à chaque pièce ayant une photo. */
export async function withPhotos(supabase: Supa, items: Item[]): Promise<Item[]> {
  const paths = items.map((i) => i.photo_path).filter((p): p is string => !!p);
  if (!paths.length) return items;
  const { data } = await supabase.storage.from("vetements").createSignedUrls(paths, 3600);
  const urls = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return items.map((i) => ({ ...i, photo_url: i.photo_path ? urls.get(i.photo_path) ?? null : null }));
}

export async function getItems(supabase: Supa): Promise<Item[]> {
  const { data } = await supabase.from("items").select("*").order("created_at", { ascending: false });
  return withPhotos(supabase, (data ?? []) as Item[]);
}

export async function countItems(supabase: Supa): Promise<number> {
  const { count } = await supabase.from("items").select("id", { count: "exact", head: true });
  return count ?? 0;
}

export async function getOutfits(supabase: Supa, opts: { favoris?: boolean; ids?: string[] } = {}): Promise<Outfit[]> {
  let q = supabase.from("outfits").select("*").order("created_at", { ascending: false });
  if (opts.favoris) q = q.eq("favori", true);
  if (opts.ids) q = q.in("id", opts.ids.length ? opts.ids : ["00000000-0000-0000-0000-000000000000"]);
  const { data } = await q;
  return (data ?? []) as Outfit[];
}

/** Date locale (Europe/Paris) au format AAAA-MM-JJ. */
export function isoDay(d = new Date()) {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);
}
