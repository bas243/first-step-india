/**
 * Pure validation, INR formatting (with non-breaking space), checkout URL guard,
 * and Markdown/device helpers. Tested with node:test.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;

export function isValidEmail(input: string): boolean {
  return EMAIL_RE.test(input.trim());
}

export function normalizeIndianPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianWhatsApp(input: string): boolean {
  const normalized = normalizeIndianPhone(input);
  return INDIAN_MOBILE_RE.test(normalized);
}

export type ContactValidationResult =
  | { valid: true; kind: 'email' | 'whatsapp'; normalized: string }
  | { valid: false; error: string };

export function validateEmailOrWhatsApp(input: string): ContactValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Please add your email or 10-digit WhatsApp number so we can send the sample.',
    };
  }

  if (trimmed.includes('@')) {
    if (isValidEmail(trimmed)) {
      return { valid: true, kind: 'email', normalized: trimmed.toLowerCase() };
    }
    return {
      valid: false,
      error: 'That email looks off. Check for a typo?',
    };
  }

  if (isValidIndianWhatsApp(trimmed)) {
    return {
      valid: true,
      kind: 'whatsapp',
      normalized: normalizeIndianPhone(trimmed),
    };
  }

  return {
    valid: false,
    error: 'Enter a valid email or a 10-digit Indian WhatsApp number.',
  };
}

/** Formats INR using Indian grouping and a non-breaking space before digits ("₹\u00A0199"). */
export function formatInr(amount: number): string {
  const num = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `₹\u00A0${num}`;
}

export function getRealDiscountPercent(
  currentPrice: number,
  originalPrice: number | null | undefined
): number | null {
  if (
    originalPrice === null ||
    originalPrice === undefined ||
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(currentPrice) ||
    originalPrice <= currentPrice ||
    currentPrice <= 0
  ) {
    return null;
  }
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

export function isCheckoutUrlConfigured(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  if (/YOUR_|REPLACE_|EXAMPLE\.COM/i.test(trimmed)) return false;
  return true;
}

export function getWhatsAppHref(number: string, prefill: string): string | null {
  const digits = number.replace(/\D/g, '');
  if (!/^\d{10,15}$/.test(digits)) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefill)}`;
}

export function getScrollSceneIndex(progress: number, sceneCount = 5): number {
  const clamped = Math.min(1, Math.max(0, progress));
  const idx = Math.floor(clamped * sceneCount);
  return Math.min(sceneCount - 1, Math.max(0, idx));
}

export function getHighlightedWordCount(progress: number, totalWords: number): number {
  if (totalWords <= 0) return 0;
  if (progress <= 0.42) return 0;
  if (progress >= 0.62) return totalWords;
  const local = (progress - 0.42) / (0.62 - 0.42);
  return Math.max(1, Math.min(totalWords, Math.ceil(local * totalWords - 1e-9)));
}

export function getChecklistTicksCount(progress: number, itemCount: number): number {
  if (itemCount <= 0) return 0;
  if (progress < 0.62) return 0;
  if (progress >= 0.8) return itemCount;
  const local = (progress - 0.62) / (0.8 - 0.62);
  return Math.min(itemCount, Math.ceil(local * itemCount - 1e-9));
}
