import crypto from 'node:crypto';
import { SITE_CONFIG } from '../src/config/site.ts';

export interface CatalogItem {
  id: string;
  slug: string;
  title: string;
  amountInr: number;
  downloadEnvKey: 'INTERVIEW_BOOK_DOWNLOAD_URL' | 'ATS_RESUME_DOWNLOAD_URL';
  formatLabel: string;
}

/**
 * Authoritative server-side catalog & pricing.
 * Prices are always derived here — never trusted from the client request body.
 */
export function getServerCatalogItem(productId: string): CatalogItem | null {
  switch (productId) {
    case 'fresher-interview-question-bank':
      return {
        id: 'fresher-interview-question-bank',
        slug: 'fresher-interview-question-bank',
        title: 'Interview Mastery Book',
        amountInr: SITE_CONFIG.flagshipPriceInr,
        downloadEnvKey: 'INTERVIEW_BOOK_DOWNLOAD_URL',
        formatLabel: 'PDF Book (79+ pages)',
      };
    case 'ats-resume-template-guide':
      return {
        id: 'ats-resume-template-guide',
        slug: 'ats-resume-template-guide',
        title: 'ATS Resume Template + Guide',
        amountInr: SITE_CONFIG.atsResumePriceInr,
        downloadEnvKey: 'ATS_RESUME_DOWNLOAD_URL',
        formatLabel: 'ZIP Pack (24 files)',
      };
    default:
      return null;
  }
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );
}

export function getPublicRazorpayKeyId(): string | null {
  if (!isRazorpayConfigured()) return null;
  return process.env.RAZORPAY_KEY_ID!.trim();
}

function getRazorpaySecret(): string {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) {
    throw new Error('Razorpay is not configured on the server.');
  }
  return secret;
}

// Ephemeral fallback strictly for non-production preview if no secret env var is set
const ephemeralDownloadKey = crypto.randomBytes(32).toString('hex');

function getDownloadSigningSecret(): string {
  return (
    process.env.DOWNLOAD_TOKEN_SECRET?.trim() ||
    process.env.RAZORPAY_KEY_SECRET?.trim() ||
    ephemeralDownloadKey
  );
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyRazorpayPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  if (!orderId || !paymentId || !signature) return false;
  const secret = getRazorpaySecret();
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeEqualHex(expected, signature.trim());
}

export function verifyRazorpayWebhookSignature(
  rawBody: Buffer,
  signatureHeader: string
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return safeEqualHex(expected, signatureHeader.trim());
}

export interface DownloadTokenPayload {
  oid: string; // internal order id
  pid: string; // product id
  exp: number; // unix epoch ms
}

export function createSignedDownloadToken(
  orderId: string,
  productId: string,
  validityDays = Number(SITE_CONFIG.refundTimeline.linkValidityDays) || 30
): string {
  const payload: DownloadTokenPayload = {
    oid: orderId,
    pid: productId,
    exp: Date.now() + validityDays * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getDownloadSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySignedDownloadToken(token: string): DownloadTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getDownloadSigningSecret())
    .update(encoded)
    .digest('base64url');

  if (!safeEqualHex(expectedSig, sig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as Partial<DownloadTokenPayload>;
    if (
      typeof parsed.oid !== 'string' ||
      typeof parsed.pid !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return { oid: parsed.oid, pid: parsed.pid, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function getSafeDownloadTargetUrl(productId: string): string | null {
  const item = getServerCatalogItem(productId);
  if (!item) return null;
  const raw = process.env[item.downloadEnvKey]?.trim().replace(/^["']|["']$/g, '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export interface DownloadEnvStatus {
  envKey: string;
  configured: boolean;
  reason: 'ok' | 'missing' | 'invalid_url' | 'not_https';
}

export function getDownloadEnvStatus(productId: string): DownloadEnvStatus {
  const item = getServerCatalogItem(productId);
  if (!item) {
    return { envKey: 'UNKNOWN', configured: false, reason: 'missing' };
  }
  const raw = process.env[item.downloadEnvKey]?.trim().replace(/^["']|["']$/g, '').trim();
  if (!raw) {
    return { envKey: item.downloadEnvKey, configured: false, reason: 'missing' };
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') {
      return { envKey: item.downloadEnvKey, configured: false, reason: 'not_https' };
    }
    return { envKey: item.downloadEnvKey, configured: true, reason: 'ok' };
  } catch {
    return { envKey: item.downloadEnvKey, configured: false, reason: 'invalid_url' };
  }
}

/** Returns ONLY env variable NAMES matching download/book/resume keywords (never values). */
export function getDetectedDownloadEnvKeys(): string[] {
  return Object.keys(process.env).filter((k) =>
    /INTERVIEW|ATS|BOOK|RESUME|DOWNLOAD/i.test(k)
  );
}

export async function createRazorpayRemoteOrder(params: {
  amountInr: number;
  receipt: string;
  productId: string;
  productTitle: string;
  customerEmail: string;
  customerName: string;
}): Promise<{ id: string; amount: number; currency: string; receipt: string }> {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are not configured.');
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`, 'utf8').toString('base64');
  const amountPaise = Math.round(params.amountInr * 100);

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: params.receipt.slice(0, 40),
      notes: {
        productId: params.productId,
        productTitle: params.productTitle,
        customerEmail: params.customerEmail,
        customerName: params.customerName.slice(0, 80),
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Razorpay order creation failed (HTTP ${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
  };
  return data;
}
