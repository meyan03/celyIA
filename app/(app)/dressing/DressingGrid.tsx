"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Thumb } from "@/components/Thumb";
import { CATEGORIES } from "@/lib/constants";
import type { Item } from "@/lib/types";

export function DressingGrid({ items }: { items: Item[] }) {
  const [cat, setCat] = useState<string>("tout");
  const [q, setQ] = useState("");
  const shown = useMemo(
    () =>
      items.filter(
        (i) =>
          (cat === "tout" || i.categorie === cat) &&
          (!q || `${i.nom} ${i.couleurs.join(" ")} ${i.marque ?? ""}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [items, cat, q],
  );
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.id, items.filter((i) => i.categorie === c.id).length])), [items]);

  return (
    <div className="stack">
      <div className="chips">
        <button className={`chip ${cat === "tout" ? "active" : ""}`} onClick={() => setCat("tout")}>Tout ({items.length})</button>
        {CATEGORIES.filter((c) => counts[c.id]).map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? "active" : ""}`} onClick={() => setCat(c.id)}>
            {c.label} ({counts[c.id]})
          </button>
        ))}
      </div>
      <input className="input" placeholder="Rechercher une pièce, une couleur, une marque…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
      <div className="items">
        {shown.map((i) => (
          <Link key={i.id} href={`/dressing/${i.id}`} className="item">
            <Thumb item={i} />
            <div className="item-body">
              <div className="item-name">{i.nom}</div>
              <div className="item-sub">{i.nb_portes ? `Portée ${i.nb_portes} fois` : "Jamais portée"}</div>
            </div>
          </Link>
        ))}
      </div>
      {shown.length === 0 && <p className="muted center">Aucune pièce ne correspond.</p>}
    </div>
  );
}
