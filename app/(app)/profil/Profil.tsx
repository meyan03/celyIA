"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/Toast";
import { messageErreur } from "@/lib/erreurs";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export function Profil({ profile, email, stats }: { profile: Profile; email: string; stats: { pieces: number; favoris: number; tenues: number } }) {
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();
  const [prenom, setPrenom] = useState(profile.prenom ?? "");
  const [ville, setVille] = useState(profile.ville);
  const [consent, setConsent] = useState(profile.consentement_ia);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sp = profile.style_profile;

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        prenom: prenom.trim().slice(0, 60),
        ville: ville.trim().slice(0, 80) || "Paris",
        consentement_ia: consent,
        consentement_ia_at: consent ? new Date().toISOString() : null,
      })
      .eq("id", profile.id);
    setBusy(false);
    if (error) return setError(messageErreur(error));
    toast("Profil enregistré");
    router.refresh();
  }

  async function deconnexion() {
    await supabase.auth.signOut();
    router.replace("/connexion");
    router.refresh();
  }

  async function supprimer() {
    const ok = window.prompt("Cette action supprime définitivement ton compte, ton dressing et tes photos. Tape SUPPRIMER pour confirmer.");
    if (ok !== "SUPPRIMER") return;
    setBusy(true);
    const res = await fetch("/api/compte", { method: "DELETE" });
    if (!res.ok) {
      setBusy(false);
      return setError((await res.json()).error ?? "La suppression a échoué.");
    }
    window.location.href = "/";
  }

  return (
    <div className="page stack" style={{ gap: 24 }}>
      <div className="page-head">
        <div>
          <p className="eyebrow">Profil</p>
          <h1>{profile.prenom || "Mon profil"}</h1>
          <p>{email}{profile.is_premium ? " · Premium ✦" : ""}</p>
        </div>
      </div>

      <div className="grid-3">
        <div className="card center"><div className="price gold">{stats.pieces}</div><div className="small muted">pièces</div></div>
        <div className="card center"><div className="price gold">{stats.tenues}</div><div className="small muted">tenues créées</div></div>
        <div className="card center"><div className="price gold">{stats.favoris}</div><div className="small muted">favoris</div></div>
      </div>

      {error && <p className="alert alert-error">{error}</p>}

      <form className="card stack" onSubmit={enregistrer}>
        <h2>Mes informations</h2>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="prenom">Prénom</label>
            <input id="prenom" className="input" maxLength={60} value={prenom} onChange={(e) => setPrenom(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ville">Ville (météo)</label>
            <input id="ville" className="input" maxLength={80} value={ville} onChange={(e) => setVille(e.target.value)} />
          </div>
        </div>
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Autoriser l&apos;analyse de mes photos de vêtements par l&apos;IA (reconnaissance et classement automatiques).</span>
        </label>
        <div><button className="btn btn-gold" disabled={busy}>Enregistrer</button></div>
      </form>

      <div className="card stack">
        <div className="row between wrap">
          <h2>Mon profil de style</h2>
          <Link href="/onboarding" className="btn btn-sm btn-ghost">Refaire le questionnaire</Link>
        </div>
        <dl className="kv">
          <dt>Styles</dt><dd>{sp.styles?.join(", ") || "—"}</dd>
          <dt>Couleurs aimées</dt><dd>{sp.couleurs_aimees?.join(", ") || "—"}</dd>
          <dt>Couleurs évitées</dt><dd>{sp.couleurs_evitees?.join(", ") || "—"}</dd>
          <dt>Coupe</dt><dd>{sp.coupe || "—"}</dd>
          <dt>Priorité</dt><dd>{sp.priorite || "—"}</dd>
          <dt>Budget</dt><dd>{sp.budget || "—"}</dd>
        </dl>
      </div>

      <div className="card stack">
        <h2>Abonnement</h2>
        <div className="row between wrap">
          <span className="muted">{profile.is_premium ? "Premium · pièces illimitées" : `Gratuit · ${stats.pieces}/30 pièces`}</span>
          {!profile.is_premium && <Link href="/premium" className="btn btn-sm btn-cream">Passer à Premium</Link>}
        </div>
      </div>

      <div className="card stack">
        <h2>Confidentialité</h2>
        <p className="small muted" style={{ margin: 0 }}>Tes données sont chiffrées et hébergées dans l&apos;Union européenne. Tu peux les récupérer ou les supprimer à tout moment.</p>
        <div className="row wrap">
          <a href="/api/compte/export" className="btn btn-sm btn-ghost">Exporter mes données</a>
          <button className="btn btn-sm btn-ghost" onClick={deconnexion}><Icon name="logout" size={16} /> Se déconnecter</button>
          <button className="btn btn-sm btn-danger" onClick={supprimer} disabled={busy}><Icon name="trash" size={16} /> Supprimer mon compte</button>
        </div>
      </div>
    </div>
  );
}
