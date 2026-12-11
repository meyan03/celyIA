"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { messageErreur } from "@/lib/erreurs";

export default function InscriptionPage() {
  const router = useRouter();
  const [form, setForm] = useState({ prenom: "", email: "", password: "", confirm: "" });
  const [cgu, setCgu] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (form.password !== form.confirm) return setError("Les deux mots de passe ne correspondent pas.");
    if (!cgu) return setError("Merci d'accepter les conditions d'utilisation et la politique de confidentialité.");
    setLoading(true);
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
    const { data, error } = await createClient().auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: { prenom: form.prenom.trim().slice(0, 60) },
        emailRedirectTo: `${site}/auth/confirm?suite=/onboarding`,
      },
    });
    setLoading(false);
    if (error) return setError(messageErreur(error));
    if (data.session) {
      router.replace("/onboarding");
      router.refresh();
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="stack center">
        <h1>Vérifie tes emails ✉</h1>
        <p className="muted">Nous avons envoyé un lien de confirmation à <strong>{form.email}</strong>. Clique dessus pour activer ton compte.</p>
        <Link href="/connexion" className="btn btn-ghost">Retour à la connexion</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="stack">
      <h1>Crée ton compte ✦</h1>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <div className="field">
        <label htmlFor="prenom">Prénom</label>
        <input id="prenom" className="input" autoComplete="given-name" required maxLength={60} value={form.prenom} onChange={set("prenom")} />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" className="input" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
      </div>
      <div className="field">
        <label htmlFor="password">Mot de passe (8 caractères minimum)</label>
        <input id="password" className="input" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={set("password")} />
      </div>
      <div className="field">
        <label htmlFor="confirm">Confirme le mot de passe</label>
        <input id="confirm" className="input" type="password" autoComplete="new-password" required value={form.confirm} onChange={set("confirm")} />
      </div>
      <label className="check">
        <input type="checkbox" checked={cgu} onChange={(e) => setCgu(e.target.checked)} />
        <span>J&apos;accepte les conditions d&apos;utilisation et la politique de confidentialité de Cely IA.</span>
      </label>
      <button className="btn btn-gold btn-block" disabled={loading}>{loading ? "Création…" : "Créer mon compte"}</button>
      <p className="auth-foot">Déjà un compte ? <Link href="/connexion">Se connecter</Link></p>
    </form>
  );
}
