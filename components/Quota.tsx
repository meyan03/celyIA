import Link from "next/link";
import { QUOTA_GRATUIT } from "@/lib/constants";

export function Quota({ count, premium }: { count: number; premium: boolean }) {
  if (premium) return <p className="small gold">Premium ✦ · {count} pièces</p>;
  const pct = Math.min(100, Math.round((count / QUOTA_GRATUIT) * 100));
  return (
    <div className="quota">
      <div className="quota-bar"><span style={{ width: `${pct}%` }} /></div>
      <small>{count}/{QUOTA_GRATUIT} vêtements</small>
      {count >= QUOTA_GRATUIT - 5 && <Link href="/premium" className="link small">Passer à Premium</Link>}
    </div>
  );
}
