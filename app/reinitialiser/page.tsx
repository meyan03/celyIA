"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Brand } from "@/components/Brand";
import { createClient } from "@/lib/supabase/client";
import { messageErreur } from "@/lib/erreurs";

export default function ReinitialiserPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(messageErreur(error));
    router.replace("/accueil");
    router.refresh();
  }

  return (
    <main className="auth">
      <form onSubmit={onSubmit} className="auth-card stack">
        <Brand />
        <h1>Nouveau mot de passe</h1>
        {error && <p className="alert alert-error">{error}</p>}
        <div className="field">
          <label htmlFor="password">Nouveau mot de passe</label>
          <input id="password" className="input" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirme-le</label>
          <input id="confirm" className="input" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <button className="btn btn-gold btn-block" disabled={loading}>{loading ? "Enregistrement…" : "Enregistrer"}</button>
      </form>
    </main>
  );
}
