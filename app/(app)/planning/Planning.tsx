"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { Thumb } from "@/components/Thumb";
import { useToast } from "@/components/Toast";
import { messageErreur } from "@/lib/erreurs";
import { createClient } from "@/lib/supabase/client";
import type { Item, Outfit } from "@/lib/types";

type Row = { id: string; jour: string; outfit_id: string; porte: boolean };

export function Planning({ today, planning, outfits, items }: { today: string; planning: Row[]; outfits: Outfit[]; items: Item[] }) {
  const router = useRouter();
  const toast = useToast();
  const [error, setError] = useState("");
  const supabase = useMemo(() => createClient(), []);
  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const outfitsById = useMemo(() => new Map(outfits.map((o) => [o.id, o])), [outfits]);
  const byDay = useMemo(() => new Map(planning.map((p) => [p.jour, p])), [planning]);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${today}T12:00:00`);
    d.setDate(d.getDate() + i);
    return { iso: d.toISOString().slice(0, 10), date: d };
  });

  async function porte(row: Row) {
    const { error } = await supabase.rpc("marquer_porte", { p_planning_id: row.id });
    if (error) return setError(messageErreur(error));
    toast("Tenue portée ✦ Tes statistiques sont à jour.");
    router.refresh();
  }

  async function retirer(row: Row) {
    const { error } = await supabase.from("planning").delete().eq("id", row.id);
    if (error) return setError(messageErreur(error));
    router.refresh();
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Planning</p>
          <h1>Ta semaine</h1>
          <p>Prépare tes tenues à l&apos;avance et pars l&apos;esprit léger.</p>
        </div>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="week">
        {days.map(({ iso, date }) => {
          const row = byDay.get(iso);
          const outfit = row ? outfitsById.get(row.outfit_id) : undefined;
          return (
            <div key={iso} className={`day ${iso === today ? "today" : ""}`}>
              <div>
                <div className="day-name">{iso === today ? "Aujourd'hui" : date.toLocaleDateString("fr-FR", { weekday: "long" })}</div>
                <div className="day-date">{date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</div>
              </div>
              {outfit && row ? (
                <div className="row" style={{ minWidth: 0 }}>
                  <div className="day-thumbs">
                    {outfit.item_ids.slice(0, 4).map((id) => {
                      const it = itemsById.get(id);
                      return it ? <Thumb key={id} item={it} /> : null;
                    })}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div>{outfit.titre}</div>
                    <div className="small muted">{row.porte ? "Portée ✓" : outfit.occasion}</div>
                  </div>
                </div>
              ) : (
                <div className="muted small">Aucune tenue prévue</div>
              )}
              <div className="row">
                {row ? (
                  <>
                    {!row.porte && iso === today && (
                      <button className="btn btn-sm btn-gold" onClick={() => porte(row)}><Icon name="check" size={16} /> Portée</button>
                    )}
                    <button className="btn btn-sm btn-ghost" onClick={() => retirer(row)}>Retirer</button>
                  </>
                ) : (
                  <Link className="btn btn-sm btn-ghost" href={`/tenues?jour=${iso}`}><Icon name="sparkle" size={16} /> Composer</Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
