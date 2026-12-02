"use client";

// Açılıştaki aşamalı hızlı teklif: fuar → alan ve stand tipi → stand sistemi → iletişim.
// Yanıtlar teklif formuyla aynı adrese (/api/contact/) gider; ekibe tek bir özet olarak düşer.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { useTurnstile } from "@/components/ui/useTurnstile";
import type { SvcLang } from "./service-sections";
import { FairCombobox } from "./FairCombobox";
import type { FairPick } from "@/content/fairs";

const T = {
  tr: {
    kicker: "Ücretsiz teklif alın",
    lead: "Birkaç adımda size özel teklif hazırlayalım.",
    next: "Devam",
    back: "Geri",
    send: "Teklif iste",
    sending: "Gönderiliyor…",
    q: ["Hangi fuara katılacaksınız?", "Stand alanınız ne kadar?", "Nasıl bir stand istiyorsunuz?", "Teklifi kime gönderelim?"],
    fair: "Fuar",
    fairPh: "Fuar adı, şehir veya sektör yazın",
    undecided: "Henüz karar vermedim / listede yok",
    area: "Alan (m²)",
    type: "Stand tipi",
    types: ["Sıra", "Köşe", "Yarımada", "Ada"],
    systems: [
      { v: "Ahşap (özel tasarım)", d: "Sıfırdan tasarlanır, atölyemizde üretilir." },
      { v: "Maxima (modüler)", d: "Hızlı kurulur, yeniden kullanılır." },
      { v: "Hibrit", d: "Modüler iskelet, ahşap kaplama." },
      { v: "Karar vermedim", d: "Bütçeme göre siz önerin." },
    ],
    name: "Ad soyad",
    company: "Firma",
    phone: "Telefon",
    email: "E-posta (isteğe bağlı)",
    kvkk: "Bilgilerinizi yalnızca bu teklif için kullanırız.",
    kvkkLink: "Aydınlatma metni",
    needFair: "Fuar adını yazın ya da kutuyu işaretleyin.",
    needArea: "Stand alanını m² olarak girin.",
    needSystem: "Bir seçenek belirleyin.",
    needContact: "Ad soyad ve geçerli bir telefon girin.",
    error: "Gönderilemedi. Lütfen tekrar deneyin ya da bizi arayın.",
    tooMany: "Kısa sürede çok fazla deneme yapıldı. Biraz sonra tekrar deneyin.",
    doneTitle: "Talebiniz bize ulaştı.",
    done: "Aynı gün içinde sizi arayıp teklifinizi hazırlayacağız.",
    undecidedText: "Karar verilmedi",
  },
  en: {
    kicker: "Get a free offer",
    lead: "A tailored offer in a few steps.",
    next: "Continue",
    back: "Back",
    send: "Request offer",
    sending: "Sending…",
    q: ["Which fair will you attend?", "How large is your stand?", "What kind of stand do you want?", "Who should we send the offer to?"],
    fair: "Fair",
    fairPh: "Type the fair name, city or industry",
    undecided: "Not decided yet / not listed",
    area: "Area (m²)",
    type: "Stand type",
    types: ["Inline", "Corner", "Peninsula", "Island"],
    systems: [
      { v: "Wooden (custom design)", d: "Designed from scratch, built in our workshop." },
      { v: "Maxima (modular)", d: "Quick to build, reusable." },
      { v: "Hybrid", d: "Modular frame, wooden cladding." },
      { v: "Not decided", d: "Suggest one for my budget." },
    ],
    name: "Full name",
    company: "Company",
    phone: "Phone",
    email: "Email (optional)",
    kvkk: "We use your details only for this offer.",
    kvkkLink: "Privacy notice",
    needFair: "Type the fair name or tick the box.",
    needArea: "Enter the stand area in m².",
    needSystem: "Choose an option.",
    needContact: "Enter your name and a valid phone number.",
    error: "Could not send. Please try again or call us.",
    tooMany: "Too many attempts in a short time. Please try again later.",
    doneTitle: "We have received your request.",
    done: "We will call you the same day and prepare your offer.",
    undecidedText: "Not decided",
  },
  de: {
    kicker: "Kostenloses Angebot",
    lead: "In wenigen Schritten zu Ihrem individuellen Angebot.",
    next: "Weiter",
    back: "Zurück",
    send: "Angebot anfordern",
    sending: "Wird gesendet…",
    q: ["An welcher Messe nehmen Sie teil?", "Wie groß ist Ihr Stand?", "Welche Art von Stand wünschen Sie?", "An wen dürfen wir das Angebot senden?"],
    fair: "Messe",
    fairPh: "Messename, Stadt oder Branche eingeben",
    undecided: "Noch nicht entschieden / nicht aufgeführt",
    area: "Fläche (m²)",
    type: "Standart",
    types: ["Reihe", "Ecke", "Kopf", "Insel"],
    systems: [
      { v: "Holz (individuell)", d: "Von Grund auf entworfen, in unserer Werkstatt gebaut." },
      { v: "Maxima (modular)", d: "Schnell aufgebaut, wiederverwendbar." },
      { v: "Hybrid", d: "Modularer Rahmen, Holzverkleidung." },
      { v: "Noch offen", d: "Empfehlen Sie etwas für mein Budget." },
    ],
    name: "Name",
    company: "Firma",
    phone: "Telefon",
    email: "E-Mail (optional)",
    kvkk: "Wir verwenden Ihre Angaben nur für dieses Angebot.",
    kvkkLink: "Datenschutzhinweis",
    needFair: "Messenamen eingeben oder Kästchen ankreuzen.",
    needArea: "Standfläche in m² eingeben.",
    needSystem: "Bitte eine Option wählen.",
    needContact: "Bitte Namen und gültige Telefonnummer eingeben.",
    error: "Senden fehlgeschlagen. Bitte erneut versuchen oder anrufen.",
    tooMany: "Zu viele Versuche in kurzer Zeit. Bitte später erneut versuchen.",
    doneTitle: "Ihre Anfrage ist bei uns.",
    done: "Wir rufen Sie noch am selben Tag an und erstellen Ihr Angebot.",
    undecidedText: "Noch nicht entschieden",
  },
  it: {
    kicker: "Richiedete un preventivo gratuito",
    lead: "Prepariamo in pochi passaggi un preventivo su misura per voi.",
    next: "Avanti",
    back: "Indietro",
    send: "Richiedete il preventivo",
    sending: "Invio in corso…",
    q: ["A quale fiera parteciperete?", "Quanto è grande il vostro stand?", "Che tipo di stand desiderate?", "A chi dobbiamo inviare il preventivo?"],
    fair: "Fiera",
    fairPh: "Scrivete il nome della fiera, la città o il settore",
    undecided: "Non ho ancora deciso / non è in elenco",
    area: "Superficie (m²)",
    type: "Tipo di stand",
    types: ["In linea", "Angolare", "Penisola", "Isola"],
    systems: [
      { v: "Legno (design su misura)", d: "Progettato da zero, realizzato nel nostro laboratorio." },
      { v: "Maxima (modulare)", d: "Montaggio rapido, riutilizzabile." },
      { v: "Ibrido", d: "Struttura modulare, rivestimento in legno." },
      { v: "Non ho deciso", d: "Suggeritemi voi in base al mio budget." },
    ],
    name: "Nome e cognome",
    company: "Azienda",
    phone: "Telefono",
    email: "E-mail (facoltativa)",
    kvkk: "Utilizziamo i vostri dati solo per questo preventivo.",
    kvkkLink: "Informativa sulla privacy",
    needFair: "Scrivete il nome della fiera o spuntate la casella.",
    needArea: "Inserite la superficie dello stand in m².",
    needSystem: "Scegliete un'opzione.",
    needContact: "Inserite nome e cognome e un numero di telefono valido.",
    error: "Invio non riuscito. Riprovate o chiamateci.",
    tooMany: "Troppi tentativi in poco tempo. Riprovate più tardi.",
    doneTitle: "Abbiamo ricevuto la vostra richiesta.",
    done: "Vi chiameremo in giornata e prepareremo il vostro preventivo.",
    undecidedText: "Non deciso",
  },
  fr: {
    kicker: "Demandez un devis gratuit",
    lead: "Préparons en quelques étapes un devis sur mesure pour vous.",
    next: "Continuer",
    back: "Retour",
    send: "Demander un devis",
    sending: "Envoi en cours…",
    q: ["À quel salon allez-vous participer ?", "Quelle est la surface de votre stand ?", "Quel type de stand souhaitez-vous ?", "À qui devons-nous envoyer le devis ?"],
    fair: "Salon",
    fairPh: "Saisissez le nom du salon, la ville ou le secteur",
    undecided: "Pas encore décidé / absent de la liste",
    area: "Surface (m²)",
    type: "Type de stand",
    types: ["Linéaire", "Angle", "Péninsule", "Îlot"],
    systems: [
      { v: "Bois (conception sur mesure)", d: "Conçu de A à Z, fabriqué dans notre atelier." },
      { v: "Maxima (modulaire)", d: "Montage rapide, réutilisable." },
      { v: "Hybride", d: "Structure modulaire, habillage bois." },
      { v: "Pas encore décidé", d: "Proposez-moi une solution selon mon budget." },
    ],
    name: "Nom et prénom",
    company: "Entreprise",
    phone: "Téléphone",
    email: "E-mail (facultatif)",
    kvkk: "Nous utilisons vos données uniquement pour ce devis.",
    kvkkLink: "Politique de confidentialité",
    needFair: "Saisissez le nom du salon ou cochez la case.",
    needArea: "Indiquez la surface du stand en m².",
    needSystem: "Choisissez une option.",
    needContact: "Indiquez vos nom et prénom et un numéro de téléphone valide.",
    error: "Envoi impossible. Veuillez réessayer ou nous appeler.",
    tooMany: "Trop de tentatives en peu de temps. Veuillez réessayer plus tard.",
    doneTitle: "Nous avons bien reçu votre demande.",
    done: "Nous vous appellerons le jour même pour préparer votre devis.",
    undecidedText: "Non décidé",
  },
};

const AREAS = [12, 24, 36, 54, 100];
const field = "h-12 w-full min-w-0 border border-white/15 bg-white/[0.06] px-4 text-[16px] text-white placeholder:text-white/35 focus:border-wawa-accent focus:outline-none";
const label = "block text-[11px] tracking-[0.14em] text-white/55 uppercase";

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-10 cursor-pointer border px-3.5 text-[14px] transition-colors ${on ? "border-wawa-accent bg-wawa-accent text-wawa-charcoal" : "border-white/20 text-white hover:border-white/60"}`}
    >
      {children}
    </button>
  );
}

// İç mimarlık sayfasındaki sürüm: mekân türü → alan ve durum → hizmet kapsamı → iletişim
const INTERIOR = {
  tr: {
    q: ["Nasıl bir mekân tasarlatmak istiyorsunuz?", "Mekânınız kaç metrekare?", "Hangi hizmete ihtiyacınız var?", "Teklifi kime gönderelim?"],
    fair: "Mekân türü",
    spaces: ["Konut / Villa", "Ofis", "Mağaza / Showroom", "Kafe / Restoran", "Klinik / Sağlık", "Otel / Konaklama", "Güzellik / Spa", "Spor Salonu / Stüdyo", "Diğer"],
    type: "Mekânın durumu",
    types: ["Yeni / boş mekân", "Tadilat", "Kaba inşaat"],
    systems: [
      { v: "Tasarım ve uygulama", d: "Anahtar teslim; tasarım, üretim ve uygulama tek ekipte." },
      { v: "Yalnızca tasarım", d: "Konsept, 3D görseller ve teknik proje." },
      { v: "Yalnızca uygulama", d: "Hazır projenizi biz uygulayalım." },
      { v: "Karar vermedim", d: "İhtiyacıma göre siz önerin." },
    ],
    needFair: "Bir mekân türü seçin.",
    needArea: "Mekânın alanını m² olarak girin.",
  },
  en: {
    q: ["What kind of space do you want designed?", "How large is the space?", "Which service do you need?", "Who should we send the offer to?"],
    fair: "Space type",
    spaces: ["Home / Villa", "Office", "Store / Showroom", "Cafe / Restaurant", "Clinic / Healthcare", "Hotel", "Beauty / Spa", "Gym / Studio", "Other"],
    type: "Condition",
    types: ["New / empty", "Renovation", "Shell"],
    systems: [
      { v: "Design and build", d: "Turnkey; design, production and build in one team." },
      { v: "Design only", d: "Concept, 3D visuals and technical drawings." },
      { v: "Build only", d: "We build your existing design." },
      { v: "Not decided", d: "Suggest what fits my needs." },
    ],
    needFair: "Choose a space type.",
    needArea: "Enter the area in m².",
  },
  de: {
    q: ["Welchen Raum möchten Sie gestalten lassen?", "Wie groß ist der Raum?", "Welche Leistung benötigen Sie?", "An wen dürfen wir das Angebot senden?"],
    fair: "Raumtyp",
    spaces: ["Wohnung / Villa", "Büro", "Laden / Showroom", "Café / Restaurant", "Praxis / Klinik", "Hotel", "Beauty / Spa", "Fitness / Studio", "Sonstiges"],
    type: "Zustand",
    types: ["Neu / leer", "Renovierung", "Rohbau"],
    systems: [
      { v: "Planung und Ausführung", d: "Schlüsselfertig; alles aus einer Hand." },
      { v: "Nur Planung", d: "Konzept, 3D-Visualisierung und Werkplanung." },
      { v: "Nur Ausführung", d: "Wir setzen Ihren Entwurf um." },
      { v: "Noch offen", d: "Empfehlen Sie, was zu mir passt." },
    ],
    needFair: "Bitte einen Raumtyp wählen.",
    needArea: "Fläche in m² eingeben.",
  },
  it: {
    q: ["Che tipo di spazio volete far progettare?", "Quanti metri quadrati misura il vostro spazio?", "Di quale servizio avete bisogno?", "A chi dobbiamo inviare il preventivo?"],
    fair: "Tipo di spazio",
    spaces: ["Abitazione / Villa", "Ufficio", "Negozio / Showroom", "Caffè / Ristorante", "Clinica / Sanità", "Hotel / Ospitalità", "Bellezza / Spa", "Palestra / Studio", "Altro"],
    type: "Stato dello spazio",
    types: ["Spazio nuovo / vuoto", "Ristrutturazione", "Al grezzo"],
    systems: [
      { v: "Progettazione e realizzazione", d: "Chiavi in mano; progettazione, produzione e realizzazione con un unico team." },
      { v: "Solo progettazione", d: "Concept, render 3D e progetto tecnico." },
      { v: "Solo realizzazione", d: "Realizziamo noi il vostro progetto esistente." },
      { v: "Non ho deciso", d: "Suggeritemi voi in base alle mie esigenze." },
    ],
    needFair: "Scegliete un tipo di spazio.",
    needArea: "Inserite la superficie dello spazio in m².",
  },
  fr: {
    q: ["Quel type d'espace souhaitez-vous faire aménager ?", "Quelle est la surface de votre espace ?", "De quel service avez-vous besoin ?", "À qui devons-nous envoyer le devis ?"],
    fair: "Type d'espace",
    spaces: ["Logement / Villa", "Bureau", "Boutique / Showroom", "Café / Restaurant", "Clinique / Santé", "Hôtel / Hébergement", "Beauté / Spa", "Salle de sport / Studio", "Autre"],
    type: "État de l'espace",
    types: ["Espace neuf / vide", "Rénovation", "Gros œuvre"],
    systems: [
      { v: "Conception et réalisation", d: "Clé en main ; conception, fabrication et réalisation par une seule équipe." },
      { v: "Conception uniquement", d: "Concept, visuels 3D et dossier technique." },
      { v: "Réalisation uniquement", d: "Nous réalisons votre projet existant." },
      { v: "Pas encore décidé", d: "Proposez-moi une solution selon mes besoins." },
    ],
    needFair: "Choisissez un type d'espace.",
    needArea: "Indiquez la surface de l'espace en m².",
  },
};
const INTERIOR_AREAS = [60, 100, 150, 250, 500];

export function QuoteWizard({
  lang,
  k,
  service,
  fairs,
  privacyHref,
  variant = "stand",
  space,
}: {
  lang: Lang;
  k: SvcLang;
  service: string;
  fairs: FairPick[];
  privacyHref: string;
  variant?: "stand" | "interior";
  space?: number;
}) {
  const interior = variant === "interior";
  const t = interior ? { ...T[k], ...INTERIOR[k] } : T[k];
  const areas = interior ? INTERIOR_AREAS : AREAS;
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ fair: interior && space !== undefined && space >= 0 ? (INTERIOR[k].spaces[space] ?? "") : "", undecided: false, area: "", type: "", system: "", name: "", company: "", phone: "", email: "", website: "" });
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const { ref: humanRef, getToken: humanToken } = useTurnstile(lang);
  const set = (p: Partial<typeof a>) => {
    setA((v) => ({ ...v, ...p }));
    setError(null);
  };
  const LAST = 3;

  const check = () => {
    if (step === 0 && !a.fair.trim() && !a.undecided) return t.needFair;
    if (step === 1 && !(Number(a.area.replace(",", ".")) > 0)) return t.needArea;
    if (step === 2 && !a.system) return t.needSystem;
    if (step === 3 && (!a.name.trim() || a.phone.replace(/\D/g, "").length < 10)) return t.needContact;
    return null;
  };

  const submit = async () => {
    setState("busy");
    const fair = a.fair.trim() || t.undecidedText;
    // Ekibe giden özet her dilde Türkçe başlıklarla yazılır
    const message = (
      interior
        ? [`Hızlı teklif (${service})`, `Mekân türü: ${fair}`, `Alan: ${a.area} m²`, `Mekânın durumu: ${a.type || "-"}`, `Hizmet kapsamı: ${a.system}`]
        : [`Hızlı teklif (${service})`, `Fuar: ${fair}`, `Alan: ${a.area} m²`, `Stand tipi: ${a.type || "-"}`, `Stand sistemi: ${a.system}`]
    ).join("\n");
    const turnstile = await humanToken();
    const res = await fetch("/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "offer", lang, name: a.name, company: a.company, phone: a.phone, email: a.email, service, area: a.area, location: fair, message, website: a.website, notice: true, turnstile }),
    }).catch(() => null);
    if (res?.ok) setState("done");
    else {
      setState("idle");
      setError(res?.status === 429 ? t.tooMany : t.error);
    }
  };

  const go = () => {
    const e = check();
    if (e) return setError(e);
    if (step < LAST) setStep(step + 1);
    else submit();
  };

  return (
    <div className="relative border border-white/10 bg-[#141414]/90 backdrop-blur-md">
      <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-wawa-accent" />
      {state === "done" ? (
        <div className="flex min-h-[340px] flex-col items-start justify-center p-6 sm:p-8" role="status">
          <span className="grid h-12 w-12 place-items-center bg-wawa-accent text-wawa-charcoal">
            <Check className="h-5 w-5" aria-hidden />
          </span>
          <p className="mt-6 font-heading text-[20px] leading-[1.3] text-white">{t.doneTitle}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">{t.done}</p>
        </div>
      ) : (
        <form
          noValidate
          className="p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <p className="flex items-center gap-2.5 text-[11px] tracking-[0.16em] text-wawa-accent uppercase">
            <span aria-hidden className="h-px w-6 bg-wawa-accent" />
            {t.kicker}
          </p>
          <p className="mt-2 text-[14px] text-white/60">{t.lead}</p>

          {/* İlerleme */}
          <div className="mt-6 flex items-center gap-3">
            <span className="text-[13px] tabular-nums text-white">
              {step + 1}/{LAST + 1}
            </span>
            <span className="flex flex-1 gap-1.5">
              {Array.from({ length: LAST + 1 }, (_, i) => (
                <span key={i} className={`h-[2px] flex-1 transition-colors duration-300 ${i <= step ? "bg-wawa-accent" : "bg-white/15"}`} />
              ))}
            </span>
          </div>

          <div key={step} className="mt-6 min-h-[188px]" style={{ animation: "fadeIn .35s ease" }}>
            <p className="flex items-center gap-3 text-[18px] leading-snug text-white">
              <span className="grid h-7 w-8 shrink-0 place-items-center bg-wawa-accent text-[12px] font-medium tabular-nums text-wawa-charcoal">{String(step + 1).padStart(2, "0")}</span>
              {t.q[step]}
            </p>

            {step === 0 && interior && (
              <div className="mt-5">
                <span className={label}>{t.fair}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {INTERIOR[k].spaces.map((x) => (
                    <Chip key={x} on={a.fair === x} onClick={() => set({ fair: a.fair === x ? "" : x })}>
                      {x}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {step === 0 && !interior && (
              <div className="mt-5">
                <label htmlFor="svc-fair" className={label}>
                  {t.fair}
                </label>
                <div className="mt-2">
                  <FairCombobox
                    id="svc-fair"
                    lang={lang}
                    theme="dark"
                    picks={fairs}
                    value={a.fair}
                    disabled={a.undecided}
                    onChange={(v) => set({ fair: v })}
                    placeholder={t.fairPh}
                    className={`${field} disabled:opacity-40`}
                  />
                </div>
                <label className="mt-4 flex cursor-pointer items-center gap-3 text-[14px] text-white/80">
                  <input type="checkbox" checked={a.undecided} onChange={(e) => set({ undecided: e.target.checked, fair: e.target.checked ? "" : a.fair })} className="h-4 w-4 accent-[#E7E864]" />
                  {t.undecided}
                </label>
              </div>
            )}

            {step === 1 && (
              <div className="mt-5">
                <span className={label}>{t.area}</span>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input inputMode="decimal" aria-label={t.area} value={a.area} maxLength={6} onChange={(e) => set({ area: e.target.value.replace(/[^\d.,]/g, "") })} placeholder="m²" className={`${field} !h-10 !w-24`} />
                  {areas.map((n) => (
                    <Chip key={n} on={a.area === String(n)} onClick={() => set({ area: String(n) })}>
                      {n}
                    </Chip>
                  ))}
                </div>
                <span className={`mt-5 ${label}`}>{t.type}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {t.types.map((x) => (
                    <Chip key={x} on={a.type === x} onClick={() => set({ type: a.type === x ? "" : x })}>
                      {x}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {t.systems.map((s) => {
                  const on = a.system === s.v;
                  return (
                    <button
                      key={s.v}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set({ system: s.v })}
                      className={`cursor-pointer border p-3.5 text-left transition-colors ${on ? "border-wawa-accent bg-wawa-accent text-wawa-charcoal" : "border-white/20 text-white hover:border-white/60"}`}
                    >
                      <span className="block text-[15px] font-medium">{s.v}</span>
                      <span className={`mt-1 block text-[12px] leading-snug ${on ? "text-wawa-charcoal/75" : "text-white/55"}`}>{s.d}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 3 && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <input aria-label={t.name} placeholder={`${t.name} *`} autoComplete="name" maxLength={120} value={a.name} onChange={(e) => set({ name: e.target.value })} className={field} />
                <input aria-label={t.company} placeholder={t.company} autoComplete="organization" maxLength={160} value={a.company} onChange={(e) => set({ company: e.target.value })} className={field} />
                <input aria-label={t.phone} placeholder={`${t.phone} *`} type="tel" inputMode="tel" autoComplete="tel" maxLength={30} value={a.phone} onChange={(e) => set({ phone: e.target.value })} className={field} />
                <input aria-label={t.email} placeholder={t.email} type="email" autoComplete="email" maxLength={160} value={a.email} onChange={(e) => set({ email: e.target.value })} className={field} />
                <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={a.website} onChange={(e) => set({ website: e.target.value })} />
                <div ref={humanRef} className="empty:hidden sm:col-span-2" />
                <p className="text-[12px] leading-relaxed text-white/50 sm:col-span-2">
                  {t.kvkk}{" "}
                  <Link href={privacyHref} target="_blank" className="underline underline-offset-2 hover:text-white">
                    {t.kvkkLink}
                  </Link>
                </p>
              </div>
            )}
          </div>

          <p role="alert" className="min-h-[22px] text-[13px] text-[#FF9B8F]">
            {error}
          </p>

          <div className="mt-2 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => (setStep(step - 1), setError(null))} className="inline-flex h-12 cursor-pointer items-center gap-2 text-[14px] text-white/70 hover:text-white">
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {t.back}
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={state === "busy"}
              className="group inline-flex h-12 cursor-pointer items-center gap-4 bg-wawa-accent px-6 text-[15px] font-medium text-wawa-charcoal transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-70"
            >
              {state === "busy" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  {t.sending}
                </>
              ) : (
                <>
                  {step === LAST ? t.send : t.next}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
