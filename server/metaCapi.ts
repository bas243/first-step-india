import crypto from 'node:crypto';
import { SITE_CONFIG } from '../src/config/site.ts';

export function getMetaPixelId(): string {
  return (process.env.META_PIXEL_ID?.trim() || SITE_CONFIG.analytics.metaPixelId || '').trim();
}

export function isMetaCapiConfigured(): boolean {
  const pixelId = getMetaPixelId();
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  return Boolean(
    pixelId &&
      /^\d{8,20}$/.test(pixelId) &&
      !/^0+$/.test(pixelId) &&
      token &&
      token.length > 20
  );
}

export function hashMetaValue(raw: string): string {
  return crypto.createHash('sha256').update(raw.trim().toLowerCase()).digest('hex');
}

export function normalizePhoneForMeta(rawPhone: string | undefined): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return null;
  // Normalize 10-digit Indian mobile numbers with country code 91
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

export function extractMetaCookies(cookieHeader: string | undefined): {
  fbp?: string;
  fbc?: string;
} {
  if (!cookieHeader) return {};
  const result: { fbp?: string; fbc?: string } = {};
  const pairs = cookieHeader.split(';');
  for (const part of pairs) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!val || val.length > 256) continue;
    if (key === '_fbp') result.fbp = decodeURIComponent(val);
    if (key === '_fbc') result.fbc = decodeURIComponent(val);
  }
  return result;
}

export interface MetaCapiEventInput {
  eventName: 'Purchase' | 'InitiateCheckout' | 'Lead' | 'Contact';
  eventId: string;
  eventSourceUrl?: string;
  email?: string;
  phone?: string;
  firstName?: string;
  clientIp?: string;
  clientUserAgent?: string;
  fbp?: string;
  fbc?: string;
  valueInr?: number;
  productId?: string;
  productTitle?: string;
  orderReference?: string;
}

export async function sendMetaCapiEvent(input: MetaCapiEventInput): Promise<boolean> {
  if (!isMetaCapiConfigured()) return false;

  const pixelId = getMetaPixelId();
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN!.trim();
  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();

  const userData: Record<string, unknown> = {};
  if (input.email) userData.em = [hashMetaValue(input.email)];
  const normPhone = normalizePhoneForMeta(input.phone);
  if (normPhone) userData.ph = [hashMetaValue(normPhone)];
  if (input.firstName) {
    const first = input.firstName.trim().split(/\s+/)[0];
    if (first) userData.fn = [hashMetaValue(first)];
  }
  if (input.clientIp && input.clientIp !== 'unknown') {
    userData.client_ip_address = input.clientIp;
  }
  if (input.clientUserAgent) {
    userData.client_user_agent = input.clientUserAgent.slice(0, 512);
  }
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;

  const customData: Record<string, unknown> = {
    currency: SITE_CONFIG.currency,
  };
  if (typeof input.valueInr === 'number' && Number.isFinite(input.valueInr)) {
    customData.value = input.valueInr;
  }
  if (input.productId) {
    customData.content_ids = [input.productId];
    customData.content_type = 'product';
  }
  if (input.productTitle) {
    customData.content_name = input.productTitle;
  }
  if (input.orderReference) {
    customData.order_id = input.orderReference;
  }

  const eventObj: Record<string, unknown> = {
    event_name: input.eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: input.eventId,
    action_source: 'website',
    user_data: userData,
    custom_data: customData,
  };
  if (input.eventSourceUrl && input.eventSourceUrl.startsWith('https://')) {
    eventObj.event_source_url = input.eventSourceUrl;
  }

  const payload: Record<string, unknown> = {
    data: [eventObj],
  };
  if (testEventCode) {
    payload.test_event_code = testEventCode;
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${pixelId}/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(
        `[meta-capi] Failed to send ${input.eventName} (${input.eventId}): HTTP ${res.status}: ${errText.slice(0, 220)}`
      );
      return false;
    }

    console.info(`[meta-capi] Sent ${input.eventName} (${input.eventId})`);
    return true;
  } catch (err) {
    console.error(
      `[meta-capi] Network error sending ${input.eventName} (${input.eventId}): ${
        err instanceof Error ? err.message : 'Unknown error'
      }`
    );
    return false;
  }
}
