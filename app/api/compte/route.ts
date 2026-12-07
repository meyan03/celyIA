import { NextResponse } from "next/server";
import { createAdminClient, getUser } from "@/lib/supabase/server";

// Suppression définitive du compte (droit à l'effacement, RGPD).
export async function DELETE() {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

  const admin = createAdminClient();
  // 1. Photos du dossier de l'utilisateur.
  for (;;) {
    const { data: files } = await admin.storage.from("vetements").list(user.id, { limit: 1000 });
    if (!files?.length) break;
    await admin.storage.from("vetements").remove(files.map((f) => `${user.id}/${f.name}`));
    if (files.length < 1000) break;
  }
  // 2. Compte : les tables liées sont supprimées en cascade.
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("suppression compte", error);
    return NextResponse.json({ error: "La suppression a échoué. Réessaie ou contacte le support." }, { status: 500 });
  }
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
