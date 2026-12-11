import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { BottomNav, SideNav } from "@/components/Nav";
import { Quota } from "@/components/Quota";
import { ToastProvider } from "@/components/Toast";
import { countItems, requireSession } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireSession();
  if (!profile.onboarding_termine) redirect("/onboarding");
  const count = await countItems(supabase);

  return (
    <ToastProvider>
      <div className="shell">
        <aside className="sidebar">
          <Brand href="/accueil" />
          <SideNav />
          <div className="side-foot stack">
            <Quota count={count} premium={profile.is_premium} />
          </div>
        </aside>
        <div className="main">
          <header className="topbar">
            <Brand href="/accueil" />
            <Link href="/favoris" className="icon-btn" aria-label="Favoris"><Icon name="heart" /></Link>
          </header>
          {children}
        </div>
        <BottomNav />
      </div>
    </ToastProvider>
  );
}
