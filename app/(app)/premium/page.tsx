import type { Metadata } from "next";
import { countItems, requireSession } from "@/lib/data";
import { PRIX_PREMIUM, QUOTA_GRATUIT } from "@/lib/constants";

export const metadata: Metadata = { title: "Premium" };

export default async function PremiumPage() {
  const { supabase, profile } = await requireSession();
  const count = await countItems(supabase);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Abonnement</p>
          <h1>Passer à Premium ✦</h1>
          <p>Ton dressing, sans limite.</p>
        </div>
      </div>
      <div className="plans">
        <div className="plan">
          <h2>Gratuit</h2>
          <p className="price">0 €<span> / mois</span></p>
          <ul>
            <li>Jusqu&apos;à {QUOTA_GRATUIT} pièces</li>
            <li>Reconnaissance des vêtements par IA</li>
            <li>Génération de tenues</li>
            <li>Planning de la semaine</li>
          </ul>
          <p className="small muted">{profile.is_premium ? "" : `Tu utilises ${count}/${QUOTA_GRATUIT} pièces.`}</p>
        </div>
        <div className="plan highlight">
          <h2>Premium</h2>
          <p className="price">{PRIX_PREMIUM}<span> / mois</span></p>
          <ul>
            <li>Pièces illimitées</li>
            <li>Tout ce qui est inclus en Gratuit</li>
            <li>Accès en avant-première aux nouveautés</li>
          </ul>
          {profile.is_premium ? (
            <p className="alert alert-ok">Tu es Premium. Merci ✦</p>
          ) : (
            <>
              <button className="btn btn-gold btn-block" disabled>Bientôt disponible</button>
              <p className="small muted">Le paiement en ligne arrive très prochainement.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
