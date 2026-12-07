import type { Categorie } from "./constants";

export type StyleProfile = {
  styles?: string[];
  inspirations?: string;
  couleurs_aimees?: string[];
  couleurs_evitees?: string[];
  coupe?: string;
  priorite?: string;
  incontournables?: string;
  pieces_evitees?: string;
  budget?: string;
  morphologie?: string;
};

export type Profile = {
  id: string;
  prenom: string | null;
  ville: string;
  style_profile: StyleProfile;
  onboarding_termine: boolean;
  consentement_ia: boolean;
  is_premium: boolean;
};

export type Item = {
  id: string;
  nom: string;
  categorie: Categorie;
  couleurs: string[];
  saisons: string[];
  styles: string[];
  occasions: string[];
  matiere: string | null;
  marque: string | null;
  reference: string | null;
  prix: number | null;
  photo_path: string | null;
  nb_portes: number;
  dernier_porte: string | null;
  created_at: string;
  photo_url?: string | null;
};

export type Outfit = {
  id: string;
  titre: string;
  description: string | null;
  conseil: string | null;
  occasion: string | null;
  item_ids: string[];
  favori: boolean;
  meteo: Meteo | null;
  created_at: string;
};

export type Meteo = { ville: string; temperature: number; min: number; max: number; description: string; pluie: number };
