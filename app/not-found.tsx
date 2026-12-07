import Link from "next/link";

export default function NotFound() {
  return (
    <main className="auth">
      <div className="auth-card stack center">
        <h1>Page introuvable</h1>
        <p className="muted">Cette page n&apos;existe pas ou plus.</p>
        <Link href="/accueil" className="btn btn-gold">Retour à l&apos;accueil</Link>
      </div>
    </main>
  );
}
