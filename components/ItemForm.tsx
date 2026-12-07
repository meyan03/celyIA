"use client";

import { CATEGORIES, COULEURS, OCCASIONS, SAISONS, STYLES } from "@/lib/constants";
import type { Item } from "@/lib/types";

export type ItemDraft = Pick<Item, "nom" | "categorie" | "couleurs" | "saisons" | "styles" | "occasions"> & {
  matiere: string;
  marque: string;
  reference: string;
  prix: string;
};

export const emptyDraft: ItemDraft = {
  nom: "", categorie: "haut", couleurs: [], saisons: [], styles: [], occasions: [],
  matiere: "", marque: "", reference: "", prix: "",
};

export function draftFromItem(i: Item): ItemDraft {
  return {
    nom: i.nom, categorie: i.categorie, couleurs: i.couleurs, saisons: i.saisons, styles: i.styles, occasions: i.occasions,
    matiere: i.matiere ?? "", marque: i.marque ?? "", reference: i.reference ?? "", prix: i.prix != null ? String(i.prix) : "",
  };
}

/** Convertit le brouillon en ligne pour la base (valeurs nettoyées). */
export function draftToRow(d: ItemDraft) {
  const prix = d.prix.trim() ? Number(d.prix.replace(",", ".")) : null;
  return {
    nom: d.nom.trim().slice(0, 80),
    categorie: d.categorie,
    couleurs: d.couleurs.slice(0, 5),
    saisons: d.saisons,
    styles: d.styles.slice(0, 5),
    occasions: d.occasions,
    matiere: d.matiere.trim().slice(0, 60) || null,
    marque: d.marque.trim().slice(0, 60) || null,
    reference: d.reference.trim().slice(0, 80) || null,
    prix: prix != null && Number.isFinite(prix) && prix >= 0 ? Math.round(prix * 100) / 100 : null,
  };
}

function Multi({ values, selected, onChange, labels }: { values: readonly string[]; selected: string[]; onChange: (v: string[]) => void; labels?: Record<string, string> }) {
  return (
    <div className="chips">
      {values.map((v) => {
        const on = selected.some((s) => s.toLowerCase() === v.toLowerCase());
        return (
          <button
            type="button"
            key={v}
            className={`chip ${on ? "active" : ""}`}
            onClick={() => onChange(on ? selected.filter((s) => s.toLowerCase() !== v.toLowerCase()) : [...selected, v])}
          >
            {labels?.[v] ?? v}
          </button>
        );
      })}
    </div>
  );
}

export function ItemForm({ draft, onChange }: { draft: ItemDraft; onChange: (d: ItemDraft) => void }) {
  const set = <K extends keyof ItemDraft>(k: K, v: ItemDraft[K]) => onChange({ ...draft, [k]: v });
  const occLabels = Object.fromEntries(OCCASIONS.map((o) => [o.id, o.label]));

  return (
    <div className="stack">
      <div className="field">
        <label htmlFor="nom">Nom</label>
        <input id="nom" className="input" required maxLength={80} value={draft.nom} onChange={(e) => set("nom", e.target.value)} placeholder="Blazer beige" />
      </div>
      <div className="field">
        <span className="label">Catégorie</span>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button type="button" key={c.id} className={`chip ${draft.categorie === c.id ? "active" : ""}`} onClick={() => set("categorie", c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span className="label">Couleurs</span>
        <Multi values={COULEURS.map((c) => c.nom)} selected={draft.couleurs} onChange={(v) => set("couleurs", v)} />
      </div>
      <div className="field">
        <span className="label">Saisons</span>
        <Multi values={SAISONS} selected={draft.saisons} onChange={(v) => set("saisons", v)} />
      </div>
      <div className="field">
        <span className="label">Styles</span>
        <Multi values={STYLES} selected={draft.styles} onChange={(v) => set("styles", v)} />
      </div>
      <div className="field">
        <span className="label">Occasions</span>
        <Multi values={OCCASIONS.map((o) => o.id)} labels={occLabels} selected={draft.occasions} onChange={(v) => set("occasions", v)} />
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="matiere">Matière</label>
          <input id="matiere" className="input" maxLength={60} value={draft.matiere} onChange={(e) => set("matiere", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="marque">Marque</label>
          <input id="marque" className="input" maxLength={60} value={draft.marque} onChange={(e) => set("marque", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="reference">Référence ou code-barres</label>
          <input id="reference" className="input" maxLength={80} value={draft.reference} onChange={(e) => set("reference", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="prix">Prix d&apos;achat (€)</label>
          <input id="prix" className="input" inputMode="decimal" value={draft.prix} onChange={(e) => set("prix", e.target.value)} />
        </div>
      </div>
    </div>
  );
}
