"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Brand } from "@/components/Brand";
import { COULEURS, STYLES } from "@/lib/constants";
import { messageErreur } from "@/lib/erreurs";
import { createClient } from "@/lib/supabase/client";
import type { Profile, StyleProfile } from "@/lib/types";

const COUPES = ["Ajusté", "Oversize", "Fluide", "Peu importe"];
const PRIORITES = ["Le confort", "L'esthétique", "Les deux"];
const BUDGETS = ["Moins de 30 €", "30 € à 80 €", "80 € à 150 €", "Plus de 150 €"];
const ETAPES = 7;

function Options({ values, value, onChange }: { values: string[]; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="options">
      {values.map((v) => (
        <button type="button" key={v} className={`option ${value === v ? "active" : ""}`} onClick={() => onChange(v)}>
          {v} <span className="radio" />
        </button>
      ))}
    </div>
  );
}

export function Onboarding({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<StyleProfile>(profile.style_profile ?? {});
  const [ville, setVille] = useState(profile.ville || "Paris");
  const [consent, setConsent] = useState(profile.consentement_ia);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const up = (patch: Partial<StyleProfile>) => setP((old) => ({ ...old, ...patch }));

  const toggle = (key: "styles" | "couleurs_aimees" | "couleurs_evitees", v: string) => {
    const cur = new Set(p[key] ?? []);
    if (cur.has(v)) cur.delete(v);
    else cur.add(v);
    up({ [key]: [...cur] });
  };

  // Un clic : j'aime. Deuxième clic : j'évite. Troisième : neutre.
  const cycleCouleur = (nom: string) => {
    const aime = p.couleurs_aimees?.includes(nom);
    const evite = p.couleurs_evitees?.includes(nom);
    const aimees = new Set(p.couleurs_aimees ?? []);
    const evitees = new Set(p.couleurs_evitees ?? []);
    if (!aime && !evite) aimees.add(nom);
    else if (aime) { aimees.delete(nom); evitees.add(nom); }
    else evitees.delete(nom);
    up({ couleurs_aimees: [...aimees], couleurs_evitees: [...evitees] });
  };

  async function finish() {
    setSaving(true);
    setError("");
    const { error } = await createClient()
      .from("profiles")
      .update({
        style_profile: p,
        ville: ville.trim().slice(0, 80) || "Paris",
        consentement_ia: consent,
        consentement_ia_at: consent ? new Date().toISOString() : null,
        onboarding_termine: true,
      })
      .eq("id", profile.id);
    if (error) {
      setSaving(false);
      return setError(messageErreur(error));
    }
    router.replace("/accueil");
    router.refresh();
  }

  const next = () => (step < ETAPES - 1 ? setStep(step + 1) : finish());

  return (
    <main className="onb">
      <div className="onb-card">
        <Brand href="/" />
        <div className="row between small muted">
          <span>{profile.prenom ? `Bienvenue ${profile.prenom} ✦` : "Bienvenue ✦"}</span>
          <span>{step + 1}/{ETAPES}</span>
        </div>
        <div className="progress"><span style={{ width: `${((step + 1) / ETAPES) * 100}%` }} /></div>

        {step === 0 && (
          <section className="stack">
            <h1>Quel est ton style ?</h1>
            <p className="muted">Choisis tous ceux qui te correspondent.</p>
            <div className="chips">
              {STYLES.map((s) => (
                <button type="button" key={s} className={`chip ${p.styles?.includes(s) ? "active" : ""}`} onClick={() => toggle("styles", s)}>{s}</button>
              ))}
            </div>
            <div className="field mt-s">
              <label htmlFor="insp">Personnalités ou marques qui t&apos;inspirent (facultatif)</label>
              <input id="insp" className="input" maxLength={200} value={p.inspirations ?? ""} onChange={(e) => up({ inspirations: e.target.value })} />
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="stack">
            <h1>Quelles couleurs aimes-tu ?</h1>
            <p className="muted">Un toucher : tu aimes. Deux : tu évites. Trois : neutre.</p>
            <div className="color-grid">
              {COULEURS.map((c) => (
                <button
                  type="button"
                  key={c.nom}
                  title={c.nom}
                  aria-label={c.nom}
                  className={`color-dot ${p.couleurs_aimees?.includes(c.nom) ? "active" : ""} ${p.couleurs_evitees?.includes(c.nom) ? "avoid" : ""}`}
                  style={{ background: c.hex }}
                  onClick={() => cycleCouleur(c.nom)}
                />
              ))}
            </div>
            <p className="small muted">
              Aimées : {p.couleurs_aimees?.join(", ") || "aucune"} · Évitées : {p.couleurs_evitees?.join(", ") || "aucune"}
            </p>
          </section>
        )}

        {step === 2 && (
          <section className="stack">
            <h1>Ta coupe préférée ?</h1>
            <p className="muted">Comment aimes-tu que tes vêtements te vont ?</p>
            <Options values={COUPES} value={p.coupe} onChange={(v) => up({ coupe: v })} />
          </section>
        )}

        {step === 3 && (
          <section className="stack">
            <h1>Tes priorités ?</h1>
            <p className="muted">Qu&apos;est-ce qui compte le plus pour toi ?</p>
            <Options values={PRIORITES} value={p.priorite} onChange={(v) => up({ priorite: v })} />
          </section>
        )}

        {step === 4 && (
          <section className="stack">
            <h1>Ton budget habituel ?</h1>
            <p className="muted">Quel est ton budget moyen par pièce ?</p>
            <Options values={BUDGETS} value={p.budget} onChange={(v) => up({ budget: v })} />
          </section>
        )}

        {step === 5 && (
          <section className="stack">
            <h1>Pièces que tu aimes</h1>
            <div className="field">
              <label htmlFor="inc">Tes incontournables</label>
              <input id="inc" className="input" placeholder="Blazer, jean droit, baskets blanches…" maxLength={200} value={p.incontournables ?? ""} onChange={(e) => up({ incontournables: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="evit">Les pièces que tu évites</label>
              <input id="evit" className="input" placeholder="Jupes courtes, imprimés…" maxLength={200} value={p.pieces_evitees ?? ""} onChange={(e) => up({ pieces_evitees: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="morpho">Ta morphologie, ce que tu aimes mettre en valeur ou couvrir (facultatif)</label>
              <textarea id="morpho" className="textarea" maxLength={300} value={p.morphologie ?? ""} onChange={(e) => up({ morphologie: e.target.value })} />
            </div>
          </section>
        )}

        {step === 6 && (
          <section className="stack">
            <h1>Dernière étape</h1>
            <div className="field">
              <label htmlFor="ville">Ta ville (pour la météo du jour)</label>
              <input id="ville" className="input" maxLength={80} value={ville} onChange={(e) => setVille(e.target.value)} />
            </div>
            <div className="card">
              <label className="check">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  J&apos;accepte que les photos de mes vêtements soient analysées par l&apos;intelligence artificielle pour les reconnaître
                  et les classer automatiquement. Les photos restent privées et je peux retirer ce consentement à tout moment
                  depuis mon profil. Sans ce consentement, je renseigne mes pièces à la main.
                </span>
              </label>
            </div>
            {error && <p className="alert alert-error">{error}</p>}
          </section>
        )}

        <div className="row between mt">
          {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Retour</button> : <span />}
          <button type="button" className="btn btn-gold" onClick={next} disabled={saving}>
            {step === ETAPES - 1 ? (saving ? "Enregistrement…" : "Terminer ✦") : "Suivant"}
          </button>
        </div>
      </div>
    </main>
  );
}
