"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { messageErreur } from "@/lib/erreurs";

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${site}/auth/confirm?suite=/reinitialiser`,
    });
    setLoading(false);
    // Même message que l'adresse existe ou non, pour ne pas révéler les comptes.
    if (error && /rate limit/i.test(error.message)) return setError(messageErreur(error));
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="stack">
      <h1>Mot de passe oublié ?</h1>
      {sent ? (
        <p className="alert alert-ok">Si un compte existe pour cette adresse, tu vas recevoir un lien pour choisir un nouveau mot de passe.</p>
      ) : (
        <>
          <p className="muted">Entre ton email, nous t&apos;enverrons un lien pour réinitialiser ton mot de passe.</p>
          {error && <p className="alert alert-error">{error}</p>}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button className="btn btn-gold btn-block" disabled={loading}>{loading ? "Envoi…" : "Envoyer le lien"}</button>
        </>
      )}
      <p className="auth-foot"><Link href="/connexion">Retour à la connexion</Link></p>
    </form>
  );
}
