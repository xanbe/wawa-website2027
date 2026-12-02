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

// Önizleme: 1024 px, güçlü bulanıklık. Sunucuda bulanıklaştırılır, net hâli ancak telefon doğrulanınca (mühür açılınca) gelir.
// Kompozisyon ve renkler seçilir, ayrıntı okunmaz.
export async function makePreview(data: Buffer) {
  return sharp(data).rotate().resize({ width: 1024, withoutEnlargement: true }).blur(16).jpeg({ quality: 72, mozjpeg: true }).toBuffer();
}

export const dataUrl = (buf: Buffer, mime = "image/jpeg") => `data:${mime};base64,${buf.toString("base64")}`;
