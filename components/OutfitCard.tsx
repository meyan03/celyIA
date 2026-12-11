"use client";

import { Thumb } from "./Thumb";
import type { Item } from "@/lib/types";

export function OutfitCard({
  titre, description, conseil, itemIds, itemsById, children,
}: {
  titre: string;
  description?: string | null;
  conseil?: string | null;
  itemIds: string[];
  itemsById: Map<string, Item>;
  children?: React.ReactNode;
}) {
  const pieces = itemIds.map((id) => itemsById.get(id)).filter((i): i is Item => !!i);
  return (
    <article className="outfit">
      <div className="outfit-pieces">
        {pieces.slice(0, 6).map((p) => (
          <figure key={p.id}>
            <Thumb item={p} />
            <figcaption>{p.nom}</figcaption>
          </figure>
        ))}
      </div>
      <div>
        <h3>{titre}</h3>
        {description && <p className="small muted" style={{ margin: "4px 0 0" }}>{description}</p>}
      </div>
      {conseil && <p className="conseil" style={{ margin: 0 }}>{conseil}</p>}
      {children && <div className="outfit-actions">{children}</div>}
    </article>
  );
}
