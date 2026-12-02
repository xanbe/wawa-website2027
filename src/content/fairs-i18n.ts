// Fuar takvimi ve fiyat rehberlerinin dillere göre adresleri ve fuar verisinin çevirileri.
// Fuar verisi (fairs.json) Türkçedir: şehir ve ülke adları burada çevrilir, serbest sektör metni yerine
// diğer dillerde sektör grubunun adı gösterilir. Beş dilin (TR, EN, DE, IT, FR) her biri kendi sayfalarına sahiptir.
import type { Lang } from "@/lib/i18n";
import { FAIRS } from "./fairs";
import { SECTOR_LABELS, pageLang, sectorGroup, type Fair, type FairLite, type FairPick, type PageLang } from "./fair-meta";

export * from "./fair-meta";

type Names = Partial<Record<Exclude<PageLang, "tr">, string>>;

// Ülke adları { İngilizce, Almanca, İtalyanca, Fransızca }
const COUNTRY: Record<string, Names> = {
  ABD: { en: "United States", de: "USA", it: "Stati Uniti", fr: "États-Unis" },
  Almanya: { en: "Germany", de: "Deutschland", it: "Germania", fr: "Allemagne" },
  Arjantin: { en: "Argentina", de: "Argentinien", it: "Argentina", fr: "Argentine" },
  Avusturya: { en: "Austria", de: "Österreich", it: "Austria", fr: "Autriche" },
  BAE: { en: "UAE", de: "VAE", it: "Emirati Arabi Uniti", fr: "Émirats arabes unis" },
  Bahreyn: { en: "Bahrain", de: "Bahrain", it: "Bahrein", fr: "Bahreïn" },
  Belçika: { en: "Belgium", de: "Belgien", it: "Belgio", fr: "Belgique" },
  "Bosna-Hersek": { en: "Bosnia and Herzegovina", de: "Bosnien und Herzegowina", it: "Bosnia ed Erzegovina", fr: "Bosnie-Herzégovine" },
  Brezilya: { en: "Brazil", de: "Brasilien", it: "Brasile", fr: "Brésil" },
  Bulgaristan: { en: "Bulgaria", de: "Bulgarien", it: "Bulgaria", fr: "Bulgarie" },
  Cezayir: { en: "Algeria", de: "Algerien", it: "Algeria", fr: "Algérie" },
  Danimarka: { en: "Denmark", de: "Dänemark", it: "Danimarca", fr: "Danemark" },
  Finlandiya: { en: "Finland", de: "Finnland", it: "Finlandia", fr: "Finlande" },
  Fransa: { en: "France", de: "Frankreich", it: "Francia", fr: "France" },
  Hollanda: { en: "Netherlands", de: "Niederlande", it: "Paesi Bassi", fr: "Pays-Bas" },
  Irak: { en: "Iraq", de: "Irak", it: "Iraq", fr: "Irak" },
  Kanada: { en: "Canada", de: "Kanada", it: "Canada", fr: "Canada" },
  Katar: { en: "Qatar", de: "Katar", it: "Qatar", fr: "Qatar" },
  Kolombiya: { en: "Colombia", de: "Kolumbien", it: "Colombia", fr: "Colombie" },
  Kuveyt: { en: "Kuwait", de: "Kuwait", it: "Kuwait", fr: "Koweït" },
  Lübnan: { en: "Lebanon", de: "Libanon", it: "Libano", fr: "Liban" },
  Macaristan: { en: "Hungary", de: "Ungarn", it: "Ungheria", fr: "Hongrie" },
  Meksika: { en: "Mexico", de: "Mexiko", it: "Messico", fr: "Mexique" },
  Mısır: { en: "Egypt", de: "Ägypten", it: "Egitto", fr: "Égypte" },
  Norveç: { en: "Norway", de: "Norwegen", it: "Norvegia", fr: "Norvège" },
  Peru: { en: "Peru", de: "Peru", it: "Perù", fr: "Pérou" },
  Polonya: { en: "Poland", de: "Polen", it: "Polonia", fr: "Pologne" },
  Portekiz: { en: "Portugal", de: "Portugal", it: "Portogallo", fr: "Portugal" },
  Romanya: { en: "Romania", de: "Rumänien", it: "Romania", fr: "Roumanie" },
  Rusya: { en: "Russia", de: "Russland", it: "Russia", fr: "Russie" },
  Slovakya: { en: "Slovakia", de: "Slowakei", it: "Slovacchia", fr: "Slovaquie" },
  Slovenya: { en: "Slovenia", de: "Slowenien", it: "Slovenia", fr: "Slovénie" },
  Suriye: { en: "Syria", de: "Syrien", it: "Siria", fr: "Syrie" },
  "Suudi Arabistan": { en: "Saudi Arabia", de: "Saudi-Arabien", it: "Arabia Saudita", fr: "Arabie saoudite" },
  Sırbistan: { en: "Serbia", de: "Serbien", it: "Serbia", fr: "Serbie" },
  Türkiye: { en: "Türkiye", de: "Türkei", it: "Turchia", fr: "Turquie" },
  Umman: { en: "Oman", de: "Oman", it: "Oman", fr: "Oman" },
  Yunanistan: { en: "Greece", de: "Griechenland", it: "Grecia", fr: "Grèce" },
  Çekya: { en: "Czechia", de: "Tschechien", it: "Repubblica Ceca", fr: "Tchéquie" },
  Ürdün: { en: "Jordan", de: "Jordanien", it: "Giordania", fr: "Jordanie" },
  İngiltere: { en: "United Kingdom", de: "Großbritannien", it: "Regno Unito", fr: "Royaume-Uni" },
  İran: { en: "Iran", de: "Iran", it: "Iran", fr: "Iran" },
  İspanya: { en: "Spain", de: "Spanien", it: "Spagna", fr: "Espagne" },
  İsveç: { en: "Sweden", de: "Schweden", it: "Svezia", fr: "Suède" },
  İsviçre: { en: "Switzerland", de: "Schweiz", it: "Svizzera", fr: "Suisse" },
  İtalya: { en: "Italy", de: "Italien", it: "Italia", fr: "Italie" },
  Şili: { en: "Chile", de: "Chile", it: "Cile", fr: "Chili" },
};

// Yazılışı dile göre değişen şehirler { İngilizce, Almanca, İtalyanca, Fransızca }; listede olmayan şehir
// ya da bir dilin karşılığı verilmemişse veri dosyasındaki yazılış olduğu gibi kalır
const CITY: Record<string, Names> = {
  "Abu Dabi": { en: "Abu Dhabi", de: "Abu Dhabi", it: "Abu Dhabi", fr: "Abou Dabi" },
  Anvers: { en: "Antwerp", de: "Antwerpen", it: "Anversa", fr: "Anvers" },
  Atina: { en: "Athens", de: "Athen", it: "Atene", fr: "Athènes" },
  Barselona: { en: "Barcelona", de: "Barcelona", it: "Barcellona", fr: "Barcelone" },
  Bağdat: { en: "Baghdad", de: "Bagdad", it: "Baghdad", fr: "Bagdad" },
  Belgrad: { en: "Belgrade", de: "Belgrad", it: "Belgrado", fr: "Belgrade" },
  Beyrut: { en: "Beirut", de: "Beirut", it: "Beirut", fr: "Beyrouth" },
  Brüksel: { en: "Brussels", de: "Brüssel", it: "Bruxelles", fr: "Bruxelles" },
  Budapeşte: { en: "Budapest", de: "Budapest", it: "Budapest", fr: "Budapest" },
  Bükreş: { en: "Bucharest", de: "Bukarest", it: "Bucarest", fr: "Bucarest" },
  Cenevre: { en: "Geneva", de: "Genf", it: "Ginevra", fr: "Genève" },
  Cezayir: { en: "Algiers", de: "Algier", it: "Algeri", fr: "Alger" },
  Cidde: { en: "Jeddah", de: "Dschidda", it: "Gedda", fr: "Djeddah" },
  "El Ayn": { en: "Al Ain", de: "Al Ain", it: "Al Ain", fr: "Al-Aïn" },
  Floransa: { en: "Florence", de: "Florenz", it: "Firenze", fr: "Florence" },
  Gdansk: { en: "Gdańsk", de: "Danzig", it: "Danzica", fr: "Gdańsk" },
  Göteborg: { en: "Gothenburg", de: "Göteborg", it: "Göteborg", fr: "Göteborg" },
  Kahire: { en: "Cairo", de: "Kairo", it: "Il Cairo", fr: "Le Caire" },
  Kopenhag: { en: "Copenhagen", de: "Kopenhagen", it: "Copenaghen", fr: "Copenhague" },
  Kuveyt: { en: "Kuwait City", de: "Kuwait-Stadt", it: "Kuwait City", fr: "Koweït" },
  Köln: { en: "Cologne", de: "Köln", it: "Colonia", fr: "Cologne" },
  Lizbon: { en: "Lisbon", de: "Lissabon", it: "Lisbona", fr: "Lisbonne" },
  Lodz: { en: "Łódź", de: "Łódź", it: "Łódź", fr: "Łódź" },
  Londra: { en: "London", de: "London", it: "Londra", fr: "Londres" },
  Maskat: { en: "Muscat", de: "Maskat", it: "Mascate", fr: "Mascate" },
  Meksiko: { en: "Mexico City", de: "Mexiko-Stadt", it: "Città del Messico", fr: "Mexico" },
  Milano: { en: "Milan", de: "Mailand", it: "Milano", fr: "Milan" },
  Moskova: { en: "Moscow", de: "Moskau", it: "Mosca", fr: "Moscou" },
  Münih: { en: "Munich", de: "München", it: "Monaco di Baviera", fr: "Munich" },
  Nürnberg: { en: "Nuremberg", de: "Nürnberg", it: "Norimberga", fr: "Nuremberg" },
  Poznan: { en: "Poznań", de: "Posen", it: "Poznań", fr: "Poznań" },
  Prag: { en: "Prague", de: "Prag", it: "Praga", fr: "Prague" },
  Riyad: { en: "Riyadh", de: "Riad", it: "Riad", fr: "Riyad" },
  Selanik: { en: "Thessaloniki", de: "Thessaloniki", it: "Salonicco", fr: "Thessalonique" },
  Sofya: { en: "Sofia", de: "Sofia", it: "Sofia", fr: "Sofia" },
  Stokholm: { en: "Stockholm", de: "Stockholm", it: "Stoccolma", fr: "Stockholm" },
  Tahran: { en: "Tehran", de: "Teheran", it: "Teheran", fr: "Téhéran" },
  Varşova: { en: "Warsaw", de: "Warschau", it: "Varsavia", fr: "Varsovie" },
  Viyana: { en: "Vienna", de: "Wien", it: "Vienna", fr: "Vienne" },
  Şam: { en: "Damascus", de: "Damaskus", it: "Damasco", fr: "Damas" },
  Şarika: { en: "Sharjah", de: "Schardscha", it: "Sharjah", fr: "Charjah" },
  Şikago: { en: "Chicago", de: "Chicago", it: "Chicago", fr: "Chicago" },
  İstanbul: { en: "Istanbul", de: "Istanbul", it: "Istanbul", fr: "Istanbul" },
  İzmir: { en: "Izmir", de: "Izmir", it: "Smirne", fr: "Izmir" },
  // Veride özgün yazılışla duran, yalnız İtalyanca ya da Fransızcada farklı yazılan şehirler
  Basel: { it: "Basilea", fr: "Bâle" },
  Basra: { it: "Bassora", fr: "Bassorah" },
  Berlin: { it: "Berlino" },
  Bern: { it: "Berna", fr: "Berne" },
  Bogota: { it: "Bogotà" },
  Bologna: { fr: "Bologne" },
  Frankfurt: { it: "Francoforte", fr: "Francfort" },
  Hamburg: { it: "Amburgo", fr: "Hambourg" },
  Hannover: { fr: "Hanovre" },
  Kortrijk: { fr: "Courtrai" },
  Leipzig: { it: "Lipsia" },
  Ljubljana: { it: "Lubiana" },
  Lyon: { it: "Lione" },
  Montreal: { it: "Montréal", fr: "Montréal" },
  "New Orleans": { fr: "La Nouvelle-Orléans" },
  Paris: { it: "Parigi" },
  Parma: { fr: "Parme" },
  Ravenna: { fr: "Ravenne" },
  Salzburg: { it: "Salisburgo", fr: "Salzbourg" },
  "São Paulo": { it: "San Paolo" },
  Stockholm: { it: "Stoccolma" },
  Stuttgart: { it: "Stoccarda" },
  Verona: { fr: "Vérone" },
  Vicenza: { fr: "Vicence" },
  Zaragoza: { it: "Saragozza", fr: "Saragosse" },
};

const pick = (map: Record<string, Names>, v: string, lang: PageLang) => (lang === "tr" ? v : (map[v]?.[lang] ?? v));
export const cityL = (city: string, lang: PageLang) => pick(CITY, city, lang);
export const countryL = (country: string, lang: PageLang) => pick(COUNTRY, country, lang);
export const sectorL = (f: Pick<Fair, "sector" | "name">, lang: PageLang) => (lang === "tr" ? f.sector : SECTOR_LABELS[lang][sectorGroup(f)]);

// Takvim listesi için dile göre hafif kopya
export function fairsLite(lang: Lang): FairLite[] {
  const l = pageLang(lang);
  return FAIRS.map((f) => ({
    slug: f.slug,
    name: f.name,
    city: cityL(f.city, l),
    country: countryL(f.country, l),
    region: f.region,
    start: f.start,
    end: f.end,
    sector: sectorL(f, l),
    group: sectorGroup(f),
  }));
}

// Teklif formlarındaki fuar seçimi için dile göre liste
export function fairPicks(lang: Lang): FairPick[] {
  const l = pageLang(lang);
  const seen = new Set<string>();
  const out: FairPick[] = [];
  for (const f of FAIRS) {
    const v = `${f.name} · ${cityL(f.city, l)}`;
    if (seen.has(v)) continue;
    seen.add(v);
    out.push({ v, c: `${cityL(f.city, l)}, ${countryL(f.country, l)}`, d: f.start, s: sectorL(f, l), r: f.region });
  }
  return out;
}
