"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { messageErreur } from "@/lib/erreurs";

export function ConnexionForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setError(messageErreur(error));
      setLoading(false);
      return;
    }
    const suite = params.get("suite");
    router.replace(suite && suite.startsWith("/") && !suite.startsWith("//") ? suite : "/accueil");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="stack">
      <h1>Bienvenue de retour ✦</h1>
      {params.get("erreur") && <p className="alert alert-error">Ce lien n&apos;est plus valide. Recommence l&apos;opération.</p>}
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <div className="row between">
          <label htmlFor="password">Mot de passe</label>
          <Link href="/mot-de-passe-oublie" className="link small">Mot de passe oublié ?</Link>
        </div>
        <input id="password" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <button className="btn btn-gold btn-block mt-s" disabled={loading}>{loading ? "Connexion…" : "Se connecter"}</button>
      <p className="auth-foot">Pas encore de compte ? <Link href="/inscription">S&apos;inscrire</Link></p>
    </form>
  );
}
