import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Thumb } from "@/components/Thumb";
import { getItems, getOutfits, isoDay, requireSession } from "@/lib/data";
import { getMeteo } from "@/lib/meteo";

export const metadata: Metadata = { title: "Accueil" };

export default async function AccueilPage() {
  const { supabase, profile } = await requireSession();
  const today = isoDay();
  const [items, meteo, { data: plan }] = await Promise.all([
    getItems(supabase),
    getMeteo(profile.ville || "Paris"),
    supabase.from("planning").select("outfit_id, porte").eq("jour", today).maybeSingle(),
  ]);
  const [tenueDuJour] = plan ? await getOutfits(supabase, { ids: [plan.outfit_id] }) : [];
  const itemsById = new Map(items.map((i) => [i.id, i]));

  // Pièces oubliées : jamais portées ou pas depuis 30 jours, ajoutées il y a plus d'une semaine.
  const limite = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const semaine = Date.now() - 7 * 86400000;
  const oubliees = items
    .filter((i) => (i.dernier_porte ? i.dernier_porte < limite : new Date(i.created_at).getTime() < semaine))
    .slice(0, 4);

  const collage = items.filter((i) => i.photo_url).slice(0, 3);
  const heure = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", timeZone: "Europe/Paris" }).format(new Date()));
  const salut = heure >= 18 ? "Bonsoir" : "Bonjour";

  return (
    <div className="page stack" style={{ gap: 28 }}>
      <div>
        <h1>{salut}{profile.prenom ? `, ${profile.prenom}` : ""} ✦</h1>
        <p className="muted" style={{ margin: "4px 0 0" }}>Prête à sublimer ton style aujourd&apos;hui ?</p>
      </div>

      <section className="hero card-cream">
        <div className="stack">
          {meteo && (
            <span className="weather muted"><Icon name="sun" size={18} /> {meteo.temperature}°C · {meteo.ville} · {meteo.description}</span>
          )}
          <h1>Quelle tenue pour aujourd&apos;hui ?</h1>
          <p className="muted" style={{ margin: 0 }}>Laisse ton styliste IA te proposer la tenue parfaite selon la météo, l&apos;occasion et ton style.</p>
          <div><Link href="/tenues" className="btn btn-ink">Découvrir mes tenues ✦</Link></div>
        </div>
        {collage.length > 0 && (
          <div className="hero-collage">
            {collage.map((i) => <Thumb key={i.id} item={i} />)}
          </div>
        )}
      </section>

      <section className="quick">
        <Link href="/dressing" className="quick-item"><span className="quick-circle"><Icon name="hanger" /></span>Mon dressing<span className="small muted">{items.length} pièces</span></Link>
        <Link href="/planning" className="quick-item"><span className="quick-circle"><Icon name="calendar" /></span>Tenues de la semaine</Link>
        <Link href="/tenues" className="quick-item"><span className="quick-circle"><Icon name="sparkle" /></span>Créer une tenue</Link>
        <Link href="/favoris" className="quick-item"><span className="quick-circle"><Icon name="heart" /></span>Mes favoris</Link>
      </section>

      {tenueDuJour && (
        <section className="stack">
          <h2>Ta tenue du jour</h2>
          <div className="card row wrap" style={{ gap: 18 }}>
            <div className="day-thumbs">
              {tenueDuJour.item_ids.slice(0, 5).map((id) => {
                const it = itemsById.get(id);
                return it ? <Thumb key={id} item={it} /> : null;
              })}
            </div>
            <div>
              <h3>{tenueDuJour.titre}</h3>
              <p className="small muted" style={{ margin: 0 }}>{tenueDuJour.description}</p>
            </div>
            <Link href="/planning" className="btn btn-sm btn-ghost" style={{ marginLeft: "auto" }}>{plan?.porte ? "Portée ✓" : "Voir le planning"}</Link>
          </div>
        </section>
      )}

      {items.length === 0 ? (
        <section className="card info-row">
          <span className="info-icon"><Icon name="camera" /></span>
          <div style={{ flex: 1 }}>
            <h3>Commence ton dressing</h3>
            <p className="small muted" style={{ margin: 0 }}>Photographie les pièces que tu portes le plus : Cely IA les reconnaît et les range pour toi.</p>
          </div>
          <Link href="/dressing/ajouter" className="btn btn-gold btn-sm">Ajouter</Link>
        </section>
      ) : (
        oubliees.length > 0 && (
          <section className="stack">
            <div className="row between">
              <h2>Pièces à redécouvrir</h2>
              <Link href="/tenues?occasion=decontracte" className="link small">Les porter cette semaine</Link>
            </div>
            <div className="items">
              {oubliees.map((i) => (
                <Link key={i.id} href={`/dressing/${i.id}`} className="item">
                  <Thumb item={i} />
                  <div className="item-body">
                    <div className="item-name">{i.nom}</div>
                    <div className="item-sub">{i.dernier_porte ? `Pas portée depuis le ${new Date(i.dernier_porte).toLocaleDateString("fr-FR")}` : "Jamais portée"}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      )}

      {!profile.is_premium && (
        <section className="card info-row">
          <span className="info-icon"><Icon name="crown" /></span>
          <div style={{ flex: 1 }}>
            <h3>Passer à Premium</h3>
            <p className="small muted" style={{ margin: 0 }}>Plus de pièces, plus de possibilités.</p>
          </div>
          <Link href="/premium" className="btn btn-cream btn-sm">Découvrir</Link>
        </section>
      )}
    </div>
  );
}
