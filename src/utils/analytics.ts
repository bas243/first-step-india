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
    fbq?: (...args: unknown[]) => void;
  }
}

export function isGa4Configured(id: string): boolean {
  return Boolean(id && /^G-[A-Z0-9]+$/i.test(id) && !id.includes('XXXX'));
}

export function isMetaPixelConfigured(id: string): boolean {
  return Boolean(id && /^\d{8,20}$/.test(id) && !/^0+$/.test(id));
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;

  const { ga4MeasurementId, metaPixelId } = SITE_CONFIG.analytics;

  if (isGa4Configured(ga4MeasurementId) && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  if (isMetaPixelConfigured(metaPixelId) && typeof window.fbq === 'function') {
    if (eventName === 'purchase') {
      window.fbq('track', 'Purchase', {
        currency: SITE_CONFIG.currency,
        value: SITE_CONFIG.flagshipPriceInr,
        ...params,
      });
    } else if (eventName === 'begin_checkout') {
      window.fbq('track', 'InitiateCheckout', {
        currency: SITE_CONFIG.currency,
        value: SITE_CONFIG.flagshipPriceInr,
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
