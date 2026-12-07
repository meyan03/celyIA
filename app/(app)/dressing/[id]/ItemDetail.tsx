"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { ItemForm, draftFromItem, draftToRow } from "@/components/ItemForm";
import { Thumb } from "@/components/Thumb";
import { useToast } from "@/components/Toast";
import { CATEGORIES, OCCASIONS, couleurHex } from "@/lib/constants";
import { messageErreur } from "@/lib/erreurs";
import { createClient } from "@/lib/supabase/client";
import type { Item } from "@/lib/types";

const euros = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export function ItemDetail({ item }: { item: Item }) {
  const router = useRouter();
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState(draftFromItem(item));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = createClient();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("items").update(draftToRow(draft)).eq("id", item.id);
    setBusy(false);
    if (error) return setError(messageErreur(error));
    setEdit(false);
    toast("Modifications enregistrées");
    router.refresh();
  }

  async function porteeAujourdhui() {
    setBusy(true);
    const today = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
    const { error } = await supabase.from("items").update({ nb_portes: item.nb_portes + 1, dernier_porte: today }).eq("id", item.id);
    setBusy(false);
    if (error) return setError(messageErreur(error));
    toast("Noté ✦");
    router.refresh();
  }

  async function supprimer() {
    if (!window.confirm(`Supprimer « ${item.nom} » de ton dressing ?`)) return;
    setBusy(true);
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) {
      setBusy(false);
      return setError(messageErreur(error));
    }
    if (item.photo_path) await supabase.storage.from("vetements").remove([item.photo_path]);
    toast("Pièce supprimée");
    router.push("/dressing");
    router.refresh();
  }

  const cat = CATEGORIES.find((c) => c.id === item.categorie)?.label;
  const occ = item.occasions.map((o) => OCCASIONS.find((x) => x.id === o)?.label ?? o).join(", ");

  return (
    <div className="page">
      <Link href="/dressing" className="row small muted"><Icon name="back" size={16} /> Mon dressing</Link>
      {error && <p className="alert alert-error mt-s">{error}</p>}
      <div className="detail mt">
        <Thumb item={item} />
        {edit ? (
          <form className="stack" onSubmit={save}>
            <ItemForm draft={draft} onChange={setDraft} />
            <div className="row wrap">
              <button className="btn btn-gold" disabled={busy}>Enregistrer</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setEdit(false); setDraft(draftFromItem(item)); }}>Annuler</button>
            </div>
          </form>
        ) : (
          <div className="stack">
            <div>
              <p className="eyebrow">{cat}</p>
              <h1>{item.nom}</h1>
            </div>
            <div className="chips">
              {item.couleurs.map((c) => (
                <span key={c} className="tag row" style={{ gap: 6 }}><span className="swatch" style={{ background: couleurHex(c), width: 12, height: 12, borderRadius: 4 }} />{c}</span>
              ))}
              {item.styles.map((s) => <span key={s} className="tag">{s}</span>)}
            </div>
            <dl className="kv card">
              <dt>Saisons</dt><dd>{item.saisons.join(", ") || "—"}</dd>
              <dt>Occasions</dt><dd>{occ || "—"}</dd>
              <dt>Matière</dt><dd>{item.matiere || "—"}</dd>
              <dt>Marque</dt><dd>{item.marque || "—"}</dd>
              <dt>Référence</dt><dd>{item.reference || "—"}</dd>
              <dt>Prix</dt><dd>{item.prix != null ? euros(Number(item.prix)) : "—"}</dd>
              <dt>Portée</dt><dd>{item.nb_portes} fois{item.dernier_porte ? `, la dernière le ${new Date(item.dernier_porte).toLocaleDateString("fr-FR")}` : ""}</dd>
              <dt>Coût par porté</dt><dd className="gold">{item.prix != null && item.nb_portes > 0 ? euros(Number(item.prix) / item.nb_portes) : "—"}</dd>
            </dl>
            <div className="row wrap">
              <button className="btn btn-gold" onClick={porteeAujourdhui} disabled={busy}><Icon name="check" size={18} /> Je la porte aujourd&apos;hui</button>
              <button className="btn btn-ghost" onClick={() => setEdit(true)}>Modifier</button>
              <button className="btn btn-danger" onClick={supprimer} disabled={busy}><Icon name="trash" size={18} /> Supprimer</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
