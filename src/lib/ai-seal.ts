import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import sharp from "sharp";
import { purposeKey } from "@/lib/phone-otp";

// Önizleme ve kilitli tam görsel.
// Üretilen görselin önizlemesi küçük ve filigranlı döner; tam çözünürlüklü görsel şifrelenip ("mühür") istemciye verilir.
// Telefon doğrulanınca istemci mührü geri gönderir, sunucu açar. Sunucuda kayıt tutulmaz (birden fazla sunucu örneğinde de çalışır).

const SEAL_TTL_MS = 2 * 60 * 60 * 1000;

// Mühür anahtarı ana gizli anahtardan ayrı türetilir (SMS kodu ve geçiş imzalarıyla paylaşılmaz)
const key = () => purposeKey("ai-seal");

// Mühür, üretildiği isteğe (brif + taslak) bağlanır: başka bir istekle ya da değiştirilmiş taslakla açılamaz
export const sealContext = (brief: unknown, sketch: string) => createHash("sha256").update(JSON.stringify(brief)).update("|").update(sketch).digest();

export function seal(data: Buffer, context: Buffer) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  c.setAAD(context);
  const head = Buffer.alloc(8);
  head.writeBigUInt64BE(BigInt(Date.now() + SEAL_TTL_MS));
  const body = Buffer.concat([c.update(Buffer.concat([head, data])), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

export function unseal(token: string, context: Buffer): { image: Buffer; id: string; exp: number } | null {
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 40) return null;
    const d = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    d.setAAD(context);
    d.setAuthTag(raw.subarray(12, 28));
    const out = Buffer.concat([d.update(raw.subarray(28)), d.final()]);
    const exp = Number(out.readBigUInt64BE(0));
    if (exp < Date.now()) return null;
    // id: mührün tek kullanımlık olması için (rastgele IV)
    return { image: out.subarray(8), id: raw.subarray(0, 12).toString("base64url"), exp };
  } catch {
    return null;
  }
}

// Tam görsel: JPEG'e çevrilir (istek ve e-posta boyutu küçük kalır)
export async function toJpeg(data: Buffer) {
  return sharp(data).rotate().jpeg({ quality: 90, mozjpeg: true }).toBuffer();
}

// "WAWA" yazısı çizgilerle çizilir: sunucuda (Vercel) yazı tipi olmadığından SVG <text> kutu (□) olarak basılıyordu
const LETTERS = {
  W: { w: 1.3, d: (x: number, y: number, h: number) => `M${x} ${y}L${x + 0.3 * h} ${y + h}L${x + 0.65 * h} ${y + 0.38 * h}L${x + h} ${y + h}L${x + 1.3 * h} ${y}` },
  A: { w: 1, d: (x: number, y: number, h: number) => `M${x} ${y + h}L${x + 0.5 * h} ${y}L${x + h} ${y + h}M${x + 0.2 * h} ${y + 0.62 * h}L${x + 0.8 * h} ${y + 0.62 * h}` },
};
function wordPath(cx: number, cy: number, h: number) {
  const gap = 0.32 * h;
  const word = ["W", "A", "W", "A"] as const;
  const total = word.reduce((t, l) => t + LETTERS[l].w * h, 0) + gap * (word.length - 1);
  let x = cx - total / 2;
  return word
    .map((l) => {
      const d = LETTERS[l].d(x, cy - h / 2, h);
      x += LETTERS[l].w * h + gap;
      return d;
    })
    .join("");
}

// Önizleme: 1024 px genişlik, çapraz tekrar eden "WAWA" filigranı
export async function makePreview(data: Buffer) {
  const { data: small, info } = await sharp(data).rotate().resize({ width: 1024, withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const h = Math.round(width / 22);
  const stepX = h * 8;
  const stepY = h * 3.4;
  const marks: string[] = [];
  for (let row = -4; row <= 4; row++)
    for (let col = -3; col <= 3; col++) marks.push(wordPath(width / 2 + col * stepX + (row % 2 ? stepX / 2 : 0), height / 2 + row * stepY, h));
  const d = marks.join("");
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <g transform="rotate(-24 ${width / 2} ${height / 2})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${d}" stroke="#000000" stroke-opacity="0.16" stroke-width="${(h * 0.16).toFixed(1)}" />
        <path d="${d}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="${(h * 0.1).toFixed(1)}" />
      </g>
    </svg>`,
  );
  return sharp(small).composite([{ input: svg, top: 0, left: 0 }]).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
}

export const dataUrl = (buf: Buffer, mime = "image/jpeg") => `data:${mime};base64,${buf.toString("base64")}`;
