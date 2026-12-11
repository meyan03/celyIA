"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { OutfitCard } from "@/components/OutfitCard";
import { useToast } from "@/components/Toast";
import { OCCASIONS } from "@/lib/constants";
import { messageErreur } from "@/lib/erreurs";
import { createClient } from "@/lib/supabase/client";
import type { Item, Meteo } from "@/lib/types";

type Proposee = { titre: string; description: string; conseil: string; item_ids: string[]; savedId?: string; favori?: boolean; planifie?: boolean };

function jours(today: string) {
  const base = new Date(`${today}T12:00:00`);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const label = i === 0 ? "Aujourd'hui" : i === 1 ? "Demain" : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" });
    return { iso, label };
  });
}

export function Tenues({ items, today, initialOccasion, initialJour }: { items: Item[]; today: string; initialOccasion?: string; initialJour?: string }) {
  const toast = useToast();
  const supabase = useMemo(() => createClient(), []);
  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const days = useMemo(() => jours(today), [today]);
  const [occasion, setOccasion] = useState<string>(OCCASIONS.some((o) => o.id === initialOccasion) ? initialOccasion! : "travail");
  const [jour, setJour] = useState(days.some((d) => d.iso === initialJour) ? initialJour! : today);
  const [precision, setPrecision] = useState("");
  const [loading, setLoading] = useState(false);
  const [tenues, setTenues] = useState<Proposee[]>([]);
  const [meteo, setMeteo] = useState<Meteo | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function generer() {
    setLoading(true);
    setError("");
    setMessage("");
    setTenues([]);
    try {
      const res = await fetch("/api/tenues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion, jour, precision: precision.trim() || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setTenues(json.tenues);
      setMeteo(json.meteo ?? null);
      setMessage(json.message ?? "");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Cely IA est indisponible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  async function sauver(index: number, patch: { favori?: boolean }) {
    const t = tenues[index];
    if (t.savedId) {
      const { error } = await supabase.from("outfits").update(patch).eq("id", t.savedId);
      if (error) throw error;
      return t.savedId;
    }
    const { data, error } = await supabase
      .from("outfits")
      .insert({ titre: t.titre.slice(0, 80), description: t.description.slice(0, 400), conseil: t.conseil.slice(0, 400), occasion, item_ids: t.item_ids, meteo, favori: !!patch.favori })
      .select("id")
      .single();
    if (error) throw error;
    return data.id as string;
  }

  async function favori(index: number) {
    try {
      const on = !tenues[index].favori;
      const id = await sauver(index, { favori: on });
      setTenues((ts) => ts.map((t, i) => (i === index ? { ...t, savedId: id, favori: on } : t)));
      toast(on ? "Ajoutée à tes favoris ♡" : "Retirée des favoris");
    } catch (e) {
      setError(messageErreur(e));
    }
  }

  async function planifier(index: number) {
    try {
      const id = await sauver(index, {});
      const { error } = await supabase.from("planning").upsert({ jour, outfit_id: id, porte: false }, { onConflict: "user_id,jour" });
      if (error) throw error;
      setTenues((ts) => ts.map((t, i) => (i === index ? { ...t, savedId: id, planifie: true } : t)));
      toast(`Planifiée pour ${days.find((d) => d.iso === jour)?.label.toLowerCase()} ✦`);
    } catch (e) {
      setError(messageErreur(e));
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Créer une tenue</p>
          <h1>Pour quelle occasion ?</h1>
        </div>
      </div>

      <div className="card stack">
        <div className="chips">
          {OCCASIONS.map((o) => (
            <button key={o.id} className={`chip ${occasion === o.id ? "active" : ""}`} onClick={() => setOccasion(o.id)}>{o.label}</button>
          ))}
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="jour">Pour quand ?</label>
            <select id="jour" className="select" value={jour} onChange={(e) => setJour(e.target.value)}>
              {days.map((d) => <option key={d.iso} value={d.iso}>{d.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="precision">Une précision ? (facultatif)</label>
            <input id="precision" className="input" maxLength={300} placeholder="Ex. je veux porter mon blazer beige" value={precision} onChange={(e) => setPrecision(e.target.value)} />
          </div>
        </div>
        <div className="row wrap">
          <button className="btn btn-gold" onClick={generer} disabled={loading}>
            <Icon name="sparkle" size={18} /> {tenues.length ? "Proposer d'autres tenues" : "Composer mes tenues"}
          </button>
          {meteo && <span className="weather muted"><Icon name="sun" size={16} /> {meteo.ville} · {meteo.temperature}°C, {meteo.description}</span>}
        </div>
      </div>

      {error && <p className="alert alert-error mt">{error}</p>}
      {message && <p className="alert alert-ok mt">{message}</p>}
      {items.length < 3 && (
        <p className="muted mt">Ton dressing contient {items.length} pièce{items.length > 1 ? "s" : ""}. <Link href="/dressing/ajouter" className="link">Ajoute des vêtements</Link> pour des tenues plus variées.</p>
      )}

      {loading && (
        <div className="composing">
          <div className="composing-dots"><span /><span /><span /></div>
          <p>Cely IA compose tes tenues…</p>
        </div>
      )}

      {!loading && tenues.length > 0 && (
        <div className="grid-3 mt">
          {tenues.map((t, i) => (
            <OutfitCard key={i} titre={t.titre} description={t.description} conseil={t.conseil} itemIds={t.item_ids} itemsById={itemsById}>
              <button className={`btn btn-sm ${t.favori ? "btn-gold" : "btn-ghost"}`} onClick={() => favori(i)}>
                <Icon name="heart" size={16} /> {t.favori ? "Favori" : "J'aime"}
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => planifier(i)} disabled={t.planifie}>
                <Icon name="calendar" size={16} /> {t.planifie ? "Planifiée" : "Planifier"}
              </button>
            </OutfitCard>
          ))}
        </div>
      )}
    </div>
  );
}
