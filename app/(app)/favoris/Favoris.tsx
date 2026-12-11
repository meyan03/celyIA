"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Icon } from "@/components/Icon";
import { OutfitCard } from "@/components/OutfitCard";
import { useToast } from "@/components/Toast";
import { createClient } from "@/lib/supabase/client";
import type { Item, Outfit } from "@/lib/types";

export function Favoris({ outfits, items }: { outfits: Outfit[]; items: Item[] }) {
  const router = useRouter();
  const toast = useToast();
  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  async function retirer(id: string) {
    await createClient().from("outfits").update({ favori: false }).eq("id", id);
    toast("Retirée des favoris");
    router.refresh();
  }

  return (
    <div className="grid-3">
      {outfits.map((o) => (
        <OutfitCard key={o.id} titre={o.titre} description={o.description} conseil={o.conseil} itemIds={o.item_ids} itemsById={itemsById}>
          <button className="btn btn-sm btn-ghost" onClick={() => retirer(o.id)}><Icon name="heart" size={16} /> Retirer</button>
        </OutfitCard>
      ))}
    </div>
  );
}
