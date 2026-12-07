import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Cely IA">
      <span className="brand-name">Cely IA</span>
      <span className="brand-tag">Ton styliste personnel ✦</span>
    </Link>
  );
}
