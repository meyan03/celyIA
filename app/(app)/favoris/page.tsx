import type { Metadata } from "next";
import Link from "next/link";
import { getItems, getOutfits, requireSession } from "@/lib/data";
import { Favoris } from "./Favoris";

export const metadata: Metadata = { title: "Favoris" };

export default async function Page() {
  const { supabase } = await requireSession();
  const [outfits, items] = await Promise.all([getOutfits(supabase, { favoris: true }), getItems(supabase)]);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Favoris</p>
          <h1>{outfits.length} look{outfits.length > 1 ? "s" : ""} sauvegardé{outfits.length > 1 ? "s" : ""}</h1>
        </div>
      </div>
      {outfits.length === 0 ? (
        <div className="empty">
          <h2>Aucun favori pour l&apos;instant</h2>
          <p>Touche « J&apos;aime » sur une tenue proposée par Cely IA pour la retrouver ici.</p>
          <Link href="/tenues" className="btn btn-gold mt-s">Composer une tenue</Link>
        </div>
      ) : (
        <Favoris outfits={outfits} items={items} />
      )}
    </div>
  );
}
