import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Liens reçus par email : confirmation d'inscription et réinitialisation du mot de passe.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const suiteParam = url.searchParams.get("suite") ?? "/accueil";
  const suite = suiteParam.startsWith("/") && !suiteParam.startsWith("//") ? suiteParam : "/accueil";
  const supabase = await createClient();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }
  const dest = new URL(ok ? suite : "/connexion?erreur=lien", url.origin);
  return NextResponse.redirect(dest);
}
