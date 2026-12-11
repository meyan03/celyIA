"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const LINKS = [
  { href: "/accueil", label: "Accueil", icon: "home" },
  { href: "/dressing", label: "Dressing", icon: "hanger" },
  { href: "/tenues", label: "Tenues", icon: "sparkle" },
  { href: "/planning", label: "Planning", icon: "calendar" },
  { href: "/favoris", label: "Favoris", icon: "heart" },
  { href: "/profil", label: "Profil", icon: "user" },
];

const isActive = (path: string, href: string) => path === href || (path.startsWith(href + "/") && href !== "/dressing") || (href === "/dressing" && path.startsWith("/dressing") && path !== "/dressing/ajouter");

export function SideNav() {
  const path = usePathname();
  return (
    <nav className="side-nav" aria-label="Navigation principale">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={`side-link ${isActive(path, l.href) ? "active" : ""}`}>
          <Icon name={l.icon} /> {l.label}
        </Link>
      ))}
      <Link href="/dressing/ajouter" className="btn btn-gold side-add">
        <Icon name="plus" size={18} /> Ajouter un vêtement
      </Link>
    </nav>
  );
}

export function BottomNav() {
  const path = usePathname();
  const items = [LINKS[0], LINKS[1], null, LINKS[3], LINKS[5]];
  return (
    <nav className="bottom-nav" aria-label="Navigation">
      {items.map((l) =>
        l ? (
          <Link key={l.href} href={l.href} className={`bottom-link ${isActive(path, l.href) ? "active" : ""}`}>
            <Icon name={l.icon} /> {l.label}
          </Link>
        ) : (
          <Link key="plus" href="/dressing/ajouter" className="bottom-link" aria-label="Ajouter un vêtement">
            <span className="bottom-plus"><Icon name="plus" /></span>
          </Link>
        ),
      )}
    </nav>
  );
}
