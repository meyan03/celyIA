export const QUOTA_GRATUIT = 30;
export const PRIX_PREMIUM = "3,99 €";

export const CATEGORIES = [
  { id: "haut", label: "Hauts" },
  { id: "bas", label: "Bas" },
  { id: "robe", label: "Robes" },
  { id: "veste", label: "Vestes & manteaux" },
  { id: "chaussures", label: "Chaussures" },
  { id: "sac", label: "Sacs" },
  { id: "accessoire", label: "Accessoires" },
] as const;
export type Categorie = (typeof CATEGORIES)[number]["id"];
export const CATEGORIE_IDS = CATEGORIES.map((c) => c.id) as [Categorie, ...Categorie[]];

export const SAISONS = ["printemps", "été", "automne", "hiver"] as const;
export const OCCASIONS = [
  { id: "travail", label: "Travail" },
  { id: "soiree", label: "Soirée" },
  { id: "decontracte", label: "Décontracté" },
  { id: "date", label: "Rendez-vous" },
  { id: "vacances", label: "Vacances" },
  { id: "sport", label: "Sport" },
] as const;
export type OccasionId = (typeof OCCASIONS)[number]["id"];

export const STYLES = ["Chic", "Minimaliste", "Décontracté", "Romantique", "Audacieux", "Bohème", "Streetwear", "Classique"];
export const COULEURS = [
  { nom: "Blanc", hex: "#F7F3EC" }, { nom: "Crème", hex: "#EFE4D2" }, { nom: "Beige", hex: "#D8C6A6" },
  { nom: "Camel", hex: "#B88A5A" }, { nom: "Marron", hex: "#6B4A33" }, { nom: "Noir", hex: "#16120F" },
  { nom: "Gris", hex: "#8E8A86" }, { nom: "Marine", hex: "#27344F" }, { nom: "Bleu", hex: "#6F93C4" },
  { nom: "Vert", hex: "#6E8B6A" }, { nom: "Rose", hex: "#E3A6A6" }, { nom: "Rouge", hex: "#B8403A" },
  { nom: "Jaune", hex: "#E9C46A" }, { nom: "Doré", hex: "#C6A06B" },
];
export function couleurHex(nom: string) {
  return COULEURS.find((c) => c.nom.toLowerCase() === nom.toLowerCase())?.hex ?? "#3A322A";
}
