import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession, withPhotos } from "@/lib/data";
import type { Item } from "@/lib/types";
import { ItemDetail } from "./ItemDetail";

export const metadata: Metadata = { title: "Ma pièce" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase } = await requireSession();
  const { data } = await supabase.from("items").select("*").eq("id", id).maybeSingle<Item>();
  if (!data) notFound();
  const [item] = await withPhotos(supabase, [data]);
  return <ItemDetail item={item} />;
}
