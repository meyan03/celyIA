"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { ItemForm, draftToRow, emptyDraft, type ItemDraft } from "@/components/ItemForm";
import { useToast } from "@/components/Toast";
import { QUOTA_GRATUIT } from "@/lib/constants";
import { messageErreur } from "@/lib/erreurs";
import { preparerPhoto } from "@/lib/image";
import { createClient } from "@/lib/supabase/client";

type Etape = "choix" | "analyse" | "formulaire";

export function Ajouter({ userId, consent, count, premium }: { userId: string; consent: boolean; count: number; premium: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const supabase = useRef(createClient()).current;
  const camera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);
  const [etape, setEtape] = useState<Etape>("choix");
  const [preview, setPreview] = useState<string | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [draft, setDraft] = useState<ItemDraft>(emptyDraft);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [over, setOver] = useState(false);
  const plein = !premium && count >= QUOTA_GRATUIT;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setInfo("");
    try {
      const blob = await preparerPhoto(file);
      setPreview(URL.createObjectURL(blob));
      setEtape("analyse");
      const p = `${userId}/${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage.from("vetements").upload(p, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      setPath(p);

      if (!consent) {
        setInfo("Analyse automatique désactivée : renseigne ta pièce ci-dessous (tu peux l'activer dans ton profil).");
        setEtape("formulaire");
        return;
      }
      const res = await fetch("/api/analyse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: p }) });
      const json = await res.json();
      if (!res.ok) {
        setInfo(json.error ?? "Analyse indisponible : renseigne ta pièce à la main.");
      } else if (!json.analyse.est_vetement) {
        setInfo("Cely IA ne reconnaît pas de vêtement sur cette photo. Tu peux corriger ci-dessous ou reprendre une photo.");
      } else {
        const a = json.analyse;
        setDraft({ ...emptyDraft, nom: a.nom, categorie: a.categorie, couleurs: a.couleurs, saisons: a.saisons, styles: a.styles, occasions: a.occasions, matiere: a.matiere });
        setInfo("Cely IA a reconnu ta pièce ✦ Vérifie et ajuste si besoin.");
      }
      setEtape("formulaire");
    } catch (e) {
      setError(e instanceof Error && !/fetch/i.test(e.message) ? e.message : messageErreur(e));
      setEtape(path ? "formulaire" : "choix");
    }
  }

  async function annuler() {
    if (path) await supabase.storage.from("vetements").remove([path]);
    router.push("/dressing");
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.nom.trim()) return setError("Donne un nom à ta pièce.");
    setSaving(true);
    setError("");
    const { error } = await supabase.from("items").insert({ ...draftToRow(draft), photo_path: path });
    setSaving(false);
    if (error) return setError(messageErreur(error));
    toast("Pièce ajoutée à ton dressing ✦");
    router.push("/dressing");
    router.refresh();
  }

  if (plein) {
    return (
      <div className="page">
        <div className="empty">
          <h2>Ton dressing gratuit est complet</h2>
          <p>Tu as atteint les {QUOTA_GRATUIT} pièces de la version gratuite. Passe à Premium pour un dressing illimité.</p>
          <Link href="/premium" className="btn btn-gold mt-s">Découvrir Premium</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link href="/dressing" className="row small muted"><Icon name="back" size={16} /> Mon dressing</Link>
          <h1 className="mt-s">Ajouter un vêtement</h1>
        </div>
        {!premium && <span className="tag">{count}/{QUOTA_GRATUIT} vêtements</span>}
      </div>

      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <input ref={galerie} type="file" accept="image/jpeg,image/png,image/webp,image/heic" hidden onChange={(e) => onFile(e.target.files?.[0])} />

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      {etape === "choix" && (
        <div className="stack">
          <div
            className={`drop ${over ? "over" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => galerie.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && galerie.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); onFile(e.dataTransfer.files?.[0]); }}
          >
            <span className="quick-circle"><Icon name="camera" /></span>
            <strong>Dépose une photo ou clique pour choisir</strong>
            <span className="small muted">Conseil : pose la pièce à plat sur un fond uni, avec une bonne lumière.</span>
          </div>
          <div className="grid-3">
            <button className="btn btn-ghost" onClick={() => camera.current?.click()}><Icon name="camera" size={18} /> Prendre une photo</button>
            <button className="btn btn-ghost" onClick={() => galerie.current?.click()}>Depuis la galerie</button>
            <button className="btn btn-ghost" onClick={() => setEtape("formulaire")}>Saisir sans photo</button>
          </div>
        </div>
      )}

      {etape === "analyse" && (
        <div className="analyse">
          <div className="ring" />
          <h2>Cely IA analyse ta pièce…</h2>
          <ul className="steps-list">
            <li>Reconnaissance du type</li>
            <li>Détection des couleurs</li>
            <li>Analyse de la matière</li>
            <li>Catégorisation</li>
          </ul>
        </div>
      )}

      {etape === "formulaire" && (
        <form className="detail" onSubmit={enregistrer}>
          <div className="stack">
            {preview ? <img src={preview} alt="Ta pièce" className="thumb" /> : <div className="thumb thumb-empty"><Icon name="hanger" size={40} /></div>}
            {info && <p className="alert alert-ok">{info}</p>}
          </div>
          <div className="stack">
            <ItemForm draft={draft} onChange={setDraft} />
            <div className="row wrap">
              <button className="btn btn-gold" disabled={saving}>{saving ? "Enregistrement…" : "Ajouter à mon dressing"}</button>
              <button type="button" className="btn btn-ghost" onClick={annuler}>Annuler</button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
