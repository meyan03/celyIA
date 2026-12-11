import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { CATEGORIE_IDS, OCCASIONS, SAISONS } from "./constants";
import type { Item, Meteo, StyleProfile } from "./types";

const MODEL = "claude-opus-5-5";
const client = new Anthropic(); // lit ANTHROPIC_API_KEY

/** Options communes : repli automatique côté serveur si le modèle décline une requête. */
const COMMON = () => ({
  model: MODEL,
  betas: ["server-side-fallback-2026-07-01"] as Anthropic.Beta.AnthropicBeta[],
  fallbacks: "default" as const,
});

export class IAError extends Error {}

// ------------------------------------------------------------ reconnaissance d'un vêtement

const AnalyseSchema = z.object({
  est_vetement: z.boolean().describe("false si la photo ne montre pas un vêtement, des chaussures, un sac ou un accessoire"),
  nom: z.string().describe("Nom court et naturel, ex. « Blazer beige », « Jean droit brut »"),
  categorie: z.enum(CATEGORIE_IDS),
  couleurs: z.array(z.string()).describe("1 à 3 couleurs principales, en français, ex. Beige, Noir, Bleu"),
  saisons: z.array(z.enum(SAISONS)),
  styles: z.array(z.string()).describe("1 à 3 styles parmi : Chic, Minimaliste, Décontracté, Romantique, Audacieux, Bohème, Streetwear, Classique, Sport"),
  occasions: z.array(z.enum(OCCASIONS.map((o) => o.id) as [string, ...string[]])),
  matiere: z.string().describe("Matière probable, ex. Coton, Laine, Lin, Cuir, Denim ; chaîne vide si incertain"),
});
export type Analyse = z.infer<typeof AnalyseSchema>;

export async function analyserVetement(imageBase64: string, mediaType: "image/jpeg" | "image/png" | "image/webp"): Promise<Analyse> {
  const response = await client.beta.messages.parse({
    ...COMMON(),
    max_tokens: 4000,
    output_config: { effort: "low", format: betaZodOutputFormat(AnalyseSchema) },
    system:
      "Tu es l'assistant de reconnaissance de Cely IA, une application de dressing. " +
      "On te montre la photo d'une pièce de la garde-robe d'une utilisatrice. Identifie-la et catégorise-la. " +
      "Réponds en français. Catégories : haut (t-shirt, chemise, pull, top), bas (pantalon, jean, jupe, short), " +
      "robe (robes et combinaisons), veste (blazer, manteau, veste, gilet), chaussures, sac, accessoire (bijoux, ceinture, foulard, chapeau, lunettes).",
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
          { type: "text", text: "Analyse cette pièce." },
        ],
      },
    ],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new IAError("L'analyse de la photo n'a pas abouti.");
  }
  return response.parsed_output;
}

// ------------------------------------------------------------ génération de tenues

const TenuesSchema = z.object({
  tenues: z.array(
    z.object({
      titre: z.string().describe("Nom évocateur du look, 2 à 4 mots"),
      description: z.string().describe("Une phrase : pourquoi ce look fonctionne pour l'occasion et la météo"),
      conseil: z.string().describe("Un conseil de style court pour porter ce look"),
      item_ids: z.array(z.string()).describe("Identifiants des pièces du dressing qui composent le look"),
    }),
  ),
  message: z.string().describe("Si le dressing ne permet pas de tenue complète, explique ce qui manque ; sinon chaîne vide"),
});
export type TenueProposee = z.infer<typeof TenuesSchema>["tenues"][number];

export async function genererTenues(params: {
  items: Item[];
  profil: StyleProfile;
  occasion: string;
  meteo: Meteo | null;
  precision?: string;
  nombre?: number;
}): Promise<{ tenues: TenueProposee[]; message: string }> {
  const { items, profil, occasion, meteo, precision, nombre = 3 } = params;
  const ids = new Set(items.map((i) => i.id));

  // Le dressing va en premier et reste stable entre deux demandes : il est mis en cache.
  const dressing = items.map((i) => ({
    id: i.id,
    nom: i.nom,
    categorie: i.categorie,
    couleurs: i.couleurs,
    saisons: i.saisons,
    styles: i.styles,
    matiere: i.matiere,
    porte_recemment: i.dernier_porte,
    nb_portes: i.nb_portes,
  }));

  const today = new Date().toISOString().slice(0, 10);
  const demande = [
    `Occasion : ${occasion}.`,
    meteo
      ? `Météo à ${meteo.ville} : ${meteo.temperature}°C (min ${meteo.min}°C, max ${meteo.max}°C), ${meteo.description}, risque de pluie ${meteo.pluie} %.`
      : "Météo inconnue : propose des tenues de mi-saison.",
    precision ? `Précision de l'utilisatrice : ${precision.slice(0, 300)}` : "",
    `Propose ${nombre} tenues différentes. Date du jour : ${today}.`,
  ]
    .filter(Boolean)
    .join("\n");

  const response = await client.beta.messages.parse({
    ...COMMON(),
    max_tokens: 8000,
    output_config: { effort: "medium", format: betaZodOutputFormat(TenuesSchema) },
    system:
      "Tu es Cely, la styliste personnelle de l'application Cely IA. Tu composes des tenues uniquement " +
      "à partir des pièces du dressing fourni (utilise leurs identifiants exacts, n'invente aucune pièce). " +
      "Une tenue complète contient en général un haut et un bas (ou une robe), des chaussures, et si possible " +
      "une veste, un sac ou un accessoire adaptés. Respecte la météo, l'occasion et le profil de style. " +
      "Évite les couleurs que l'utilisatrice n'aime pas. Varie les tenues entre elles et remets en avant " +
      "de temps en temps une pièce peu portée. Écris en français, avec un ton chaleureux et tutoyant, sans emoji.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Profil de style :\n${JSON.stringify(profil)}\n\nDressing :\n${JSON.stringify(dressing)}`,
            cache_control: { type: "ephemeral" },
          },
          { type: "text", text: demande },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new IAError("La génération de tenues n'a pas abouti.");
  }
  const out = response.parsed_output;
  // Ne garder que des pièces qui existent vraiment dans le dressing.
  const tenues = out.tenues
    .map((t) => ({ ...t, item_ids: [...new Set(t.item_ids.filter((id) => ids.has(id)))] }))
    .filter((t) => t.item_ids.length >= 2);
  return { tenues, message: out.message };
}
