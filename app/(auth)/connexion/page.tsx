import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnexionForm } from "./ConnexionForm";

export const metadata: Metadata = { title: "Connexion" };

export default function Page() {
  return (
    <Suspense>
      <ConnexionForm />
    </Suspense>
  );
}
