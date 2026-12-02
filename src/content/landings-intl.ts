// Hizmet açılış sayfalarının İngilizce, Almanca, İtalyanca ve Fransızca ortak süreç ve kapsam kartları (process.json'dan).
// Sayfaların kendisi landings.json içinde, Türkçe sayfalarla birlikte durur.
import processData from "./process.json";

type Lang = "en" | "de" | "it" | "fr";
type Step = { title: string; text: string };
type ScopeCard = { title: string; text: string; features: string[] };
const P = processData as {
  standProcess: Record<Lang, Step[]>;
  interiorProcess: Record<Lang, Step[]>;
  interiorScope: Record<Lang, ScopeCard[]>;
};

export const STAND_PROCESS_L: Record<Lang, Step[]> = P.standProcess;
export const INTERIOR_PROCESS_L: Record<Lang, Step[]> = P.interiorProcess;
export const INTERIOR_SCOPE_L: Record<Lang, ScopeCard[]> = P.interiorScope;
