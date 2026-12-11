/** Traduit les messages d'erreur Supabase les plus courants. */
export function messageErreur(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? String(err ?? "");
  if (/QUOTA_ATTEINT/.test(msg)) return "Tu as atteint les 30 pièces de la version gratuite. Passe à Premium pour en ajouter davantage.";
  if (/Invalid login credentials/i.test(msg)) return "Email ou mot de passe incorrect.";
  if (/Email not confirmed/i.test(msg)) return "Confirme d'abord ton adresse email grâce au lien reçu.";
  if (/User already registered/i.test(msg)) return "Un compte existe déjà avec cette adresse email.";
  if (/Password should be at least/i.test(msg)) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (/weak|pwned/i.test(msg)) return "Ce mot de passe est trop faible ou trop courant. Choisis-en un autre.";
  if (/rate limit|too many/i.test(msg)) return "Trop de tentatives. Réessaie dans quelques minutes.";
  if (/same.*password|different from the old/i.test(msg)) return "Le nouveau mot de passe doit être différent de l'ancien.";
  if (/fetch|network/i.test(msg)) return "Connexion impossible. Vérifie ta connexion internet.";
  return "Une erreur est survenue. Réessaie dans un instant.";
}
