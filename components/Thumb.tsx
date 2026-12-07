/* eslint-disable @next/next/no-img-element */
import { couleurHex } from "@/lib/constants";
import type { Item } from "@/lib/types";
import { Icon } from "./Icon";

/** Photo d'une pièce (URL signée Supabase) ou, à défaut, sa couleur principale. */
export function Thumb({ item, className = "" }: { item: Pick<Item, "nom" | "photo_url" | "couleurs">; className?: string }) {
  if (item.photo_url) return <img src={item.photo_url} alt={item.nom} className={`thumb ${className}`} loading="lazy" />;
  const bg = item.couleurs[0] ? couleurHex(item.couleurs[0]) : undefined;
  return (
    <div className={`thumb thumb-empty ${className}`} style={bg ? { background: `linear-gradient(160deg, ${bg}, #171310 140%)` } : undefined} role="img" aria-label={item.nom}>
      <Icon name="hanger" size={28} />
    </div>
  );
}
