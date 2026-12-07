import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { getItems, requireSession } from "@/lib/data";
import { DressingGrid } from "./DressingGrid";

export const metadata: Metadata = { title: "Mon dressing" };

export default async function DressingPage() {
  const { supabase } = await requireSession();
  const items = await getItems(supabase);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Mon dressing</p>
          <h1>{items.length} pièce{items.length > 1 ? "s" : ""}</h1>
        </div>
        <Link href="/dressing/ajouter" className="btn btn-gold"><Icon name="plus" size={18} /> Ajouter</Link>
      </div>
      {items.length === 0 ? (
        <div className="empty">
          <h2>Ton dressing est vide</h2>
          <p>Commence par les pièces que tu portes le plus : quelques photos suffisent pour tes premières tenues.</p>
          <Link href="/dressing/ajouter" className="btn btn-gold mt-s">Ajouter ma première pièce</Link>
        </div>
      ) : (
        <DressingGrid items={items} />
      )}
    </div>
  );
}
