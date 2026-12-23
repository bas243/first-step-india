import { SITE_CONFIG } from '../config/site';

export type AnalyticsEventName =
  | 'view_item'
  | 'begin_checkout'
  | 'free_sample_signup'
  | 'contact_submit'
  | 'notify_me'
  | 'purchase'
  | 'whatsapp_click';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      push?: (...args: unknown[]) => void;
      loaded?: boolean;
      version?: string;
    };
    _fbq?: unknown;
  }
}

export function isGa4Configured(id: string): boolean {
  return Boolean(id && /^G-[A-Z0-9]+$/i.test(id) && !id.includes('XXXX'));
}

export function isMetaPixelConfigured(id: string): boolean {
  return Boolean(id && /^\d{8,20}$/.test(id) && !/^0+$/.test(id));
}

function isOptedOut(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem('firststep_cookie_pref') === 'essential';
  } catch {
    return false;
  }
}

function ensureMetaPixelLoaded(): void {
  if (typeof window === 'undefined') return;
  const { metaPixelId } = SITE_CONFIG.analytics;
  if (!isMetaPixelConfigured(metaPixelId) || isOptedOut()) return;
  if (typeof window.fbq === 'function') return;

  const fbq: NonNullable<Window['fbq']> = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
    } else if (fbq.queue) {
      fbq.queue.push(args);
    }
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', metaPixelId);
}

export function setAnalyticsConsent(choice: 'accepted' | 'essential'): void {
  if (typeof window === 'undefined') return;
  const { metaPixelId } = SITE_CONFIG.analytics;
  if (!isMetaPixelConfigured(metaPixelId)) return;

  if (choice === 'essential') {
    if (typeof window.fbq === 'function') {
      window.fbq('consent', 'revoke');
    }
    return;
  }

  ensureMetaPixelLoaded();
  if (typeof window.fbq === 'function') {
    window.fbq('consent', 'grant');
    window.fbq('track', 'PageView');
  }
}

export function trackPageView(): void {
  if (typeof window === 'undefined' || isOptedOut()) return;
  const { ga4MeasurementId, metaPixelId } = SITE_CONFIG.analytics;

  if (isGa4Configured(ga4MeasurementId) && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: window.location.pathname + window.location.search,
    });
  }

  if (isMetaPixelConfigured(metaPixelId) && typeof window.fbq === 'function') {
    window.fbq('track', 'PageView');
  }
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined' || isOptedOut()) return;

  const { ga4MeasurementId, metaPixelId } = SITE_CONFIG.analytics;

  if (isGa4Configured(ga4MeasurementId) && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  if (isMetaPixelConfigured(metaPixelId) && typeof window.fbq === 'function') {
    if (eventName === 'purchase') {
      const value = Number(params.value_inr ?? SITE_CONFIG.flagshipPriceInr);
      window.fbq('track', 'Purchase', {
        currency: SITE_CONFIG.currency,
        value: Number.isFinite(value) ? value : SITE_CONFIG.flagshipPriceInr,
        ...params,
      });
    } else if (eventName === 'begin_checkout') {
      const value = Number(params.price_inr ?? SITE_CONFIG.flagshipPriceInr);
      window.fbq('track', 'InitiateCheckout', {
        currency: SITE_CONFIG.currency,
        value: Number.isFinite(value) ? value : SITE_CONFIG.flagshipPriceInr,
        ...params,
      });
    } else if (eventName === 'view_item') {
      const value = Number(params.price_inr ?? SITE_CONFIG.flagshipPriceInr);
      window.fbq('track', 'ViewContent', {
        currency: SITE_CONFIG.currency,
        value: Number.isFinite(value) ? value : SITE_CONFIG.flagshipPriceInr,
        content_ids: params.item_id ? [String(params.item_id)] : undefined,
        content_type: 'product',
        ...params,
      });
    } else if (eventName === 'free_sample_signup') {
      window.fbq('track', 'Lead', params);
    } else if (eventName === 'contact_submit') {
      window.fbq('track', 'Contact', params);
    } else {
      window.fbq('trackCustom', eventName, params);
    }
  }
}
