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

// WAWA INTERIORS logosu (resmi vektör, 265.7 × 78.2). Yazı tipi gerektirmez: sunucuda olduğu gibi çizilir.
const WAWA_LOGO_D = "M67.15,52.97h-10.99l-12.98-36.4-13.06,36.4h-10.99L0,0h11.71l12.9,37.28L37.83,0h10.51l13.22,37.12L74.47,0h11.87l-19.2,52.97ZM95.83,40.86l-5.73,12.11h-12.03L102.36,0h10.2l24.29,52.97h-12.03l-5.58-12.11h-23.42ZM107.53,14.34l-7.17,16.65h14.5l-7.33-16.65ZM195.71,52.97h-10.99l-12.98-36.4-13.06,36.4h-10.99L128.57,0h11.71l12.9,37.28L166.4,0h10.51l13.22,37.12L203.04,0h11.87l-19.2,52.97ZM224.39,40.86l-5.73,12.11h-12.03L230.92,0h10.2l24.29,52.97h-12.03l-5.58-12.11h-23.42ZM236.1,14.34l-7.17,16.65h14.5l-7.33-16.65ZM8.97,64.8v13.19h-1.7v-13.19h1.7ZM33.82,77.98v-13.19h1.86l4.23,6.67c.98,1.54,1.74,2.93,2.37,4.28l.04-.02c-.16-1.76-.2-3.37-.2-5.42v-5.52h1.6v13.19h-1.72l-4.19-6.69c-.92-1.47-1.8-2.97-2.46-4.4l-.06.02c.1,1.66.14,3.25.14,5.44v5.63h-1.6ZM71.08,66.24h-4.01v-1.45h9.76v1.45h-4.03v11.74h-1.72v-11.74ZM107,71.8h-5.13v4.75h5.71v1.43h-7.41v-13.19h7.12v1.43h-5.42v4.17h5.13v1.41ZM131.67,64.97c.86-.18,2.09-.27,3.27-.27,1.82,0,2.99.33,3.81,1.08.67.59,1.04,1.49,1.04,2.5,0,1.74-1.1,2.89-2.48,3.37v.06c1.02.35,1.62,1.29,1.94,2.66.43,1.84.74,3.11,1.02,3.62h-1.76c-.22-.37-.51-1.51-.88-3.15-.39-1.82-1.1-2.5-2.64-2.56h-1.6v5.71h-1.7v-13.01ZM133.37,70.98h1.74c1.82,0,2.97-1,2.97-2.5,0-1.7-1.23-2.45-3.03-2.46-.82,0-1.41.08-1.68.16v4.81ZM165.77,64.8v13.19h-1.7v-13.19h1.7ZM201.89,71.25c0,4.54-2.76,6.95-6.12,6.95s-5.93-2.7-5.93-6.69c0-4.19,2.6-6.93,6.12-6.93s5.93,2.76,5.93,6.67ZM191.66,71.47c0,2.82,1.53,5.34,4.2,5.34s4.23-2.48,4.23-5.48c0-2.62-1.37-5.36-4.21-5.36s-4.23,2.6-4.23,5.5ZM225.98,64.97c.86-.18,2.09-.27,3.27-.27,1.82,0,2.99.33,3.81,1.08.67.59,1.04,1.49,1.04,2.5,0,1.74-1.1,2.89-2.48,3.37v.06c1.02.35,1.62,1.29,1.94,2.66.43,1.84.74,3.11,1.02,3.62h-1.76c-.21-.37-.51-1.51-.88-3.15-.39-1.82-1.1-2.5-2.64-2.56h-1.6v5.71h-1.7v-13.01ZM227.68,70.98h1.74c1.82,0,2.97-1,2.97-2.5,0-1.7-1.23-2.45-3.03-2.46-.82,0-1.41.08-1.68.16v4.81ZM258.15,75.91c.76.47,1.88.86,3.05.86,1.74,0,2.76-.92,2.76-2.25,0-1.23-.7-1.94-2.48-2.62-2.15-.76-3.48-1.88-3.48-3.74,0-2.05,1.7-3.58,4.26-3.58,1.35,0,2.33.31,2.91.65l-.47,1.39c-.43-.24-1.31-.63-2.5-.63-1.8,0-2.48,1.08-2.48,1.98,0,1.23.8,1.84,2.62,2.54,2.23.86,3.37,1.94,3.37,3.87,0,2.04-1.51,3.79-4.62,3.79-1.27,0-2.66-.37-3.36-.84l.43-1.43Z";

// Müşteriye verilen görsele sağ altta WAWA INTERIORS logosu filigran olarak basılır (ekibe giden kopya filigransızdır)
export async function brandMark(data: Buffer) {
  const img = sharp(data);
  const { width = 0, height = 0 } = await img.metadata();
  if (!width || !height) return data;
  const w = Math.round(width * 0.18);
  const scale = w / 265.7;
  const margin = Math.round(width * 0.03);
  const x = width - margin - w;
  const y = height - margin - Math.round(78.2 * scale);
  const shadow = Math.max(1, Math.round(width / 800));
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <path transform="translate(${x + shadow} ${y + shadow}) scale(${scale.toFixed(4)})" d="${WAWA_LOGO_D}" fill="#000000" fill-opacity="0.35" />
      <path transform="translate(${x} ${y}) scale(${scale.toFixed(4)})" d="${WAWA_LOGO_D}" fill="#ffffff" fill-opacity="0.8" />
    </svg>`,
  );
  return img.composite([{ input: svg, top: 0, left: 0 }]).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
}

export const dataUrl = (buf: Buffer, mime = "image/jpeg") => `data:${mime};base64,${buf.toString("base64")}`;
