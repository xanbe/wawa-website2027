// Fuar rehberleri: her fuarın kendi resmî sitesinden araştırılarak yazılmış özgün metin (TR/EN/DE).
// Kural: metindeki her bilgi `sources` içindeki sayfalarda yazıyor olmalı; organizatörün verdiği sayılar "organizatöre göre" diye aktarılır.
// Yeni rehber: fair-guides.json dizisine bir kayıt eklenir (slugs = fairs.json'daki fuar adresleri; Ocak/Eylül gibi aynı fuarın
// birden çok sayfası tek rehberi paylaşır). Rehberi olan fuar sayfası "<Fuar> hakkında" bölümünü ve rehber başlığını gösterir.
// İtalyanca ve Fransızca metinler ayrı dosyalardadır (fair-guides-it.json, fair-guides-fr.json; kayıt anahtarı rehberin ilk
// slug'ı). Ana dosyaya yeni rehber TR/EN/DE ile eklenir; IT/FR çevirisi henüz yoksa o dillerde İngilizce metin gösterilir.
import data from "./fair-guides.json";
import itData from "./fair-guides-it.json";
import frData from "./fair-guides-fr.json";
import type { PageLang } from "./fair-meta";

export type FairGuideText = { intro: string; sections: { h: string; p: string }[] };
export type FairGuide = { name: string; slugs: string[]; updated: string; sources: string[] } & Record<PageLang, FairGuideText>;
type Extra = { id: string } & FairGuideText;

const byId = (list: Extra[]) => new Map(list.map((x) => [x.id, { intro: x.intro, sections: x.sections }]));
const IT = byId(itData as Extra[]);
const FR = byId(frData as Extra[]);
const GUIDES: FairGuide[] = (data as Omit<FairGuide, "it" | "fr">[]).map((g) => ({ ...g, it: IT.get(g.slugs[0]) ?? g.en, fr: FR.get(g.slugs[0]) ?? g.en }));
const BY_SLUG = new Map(GUIDES.flatMap((g) => g.slugs.map((s) => [s, g] as const)));

export const getFairGuide = (slug: string): FairGuide | undefined => BY_SLUG.get(slug);
export const fairGuideCount = GUIDES.length;
