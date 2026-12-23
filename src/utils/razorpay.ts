export interface VerifiedOrderState {
  orderRef: string;
  paymentId: string;
  productId: string;
  productSlug: string;
  productTitle: string;
  amountInr: number;
  customerEmail: string;
  downloadPath: string;
  downloadReady: boolean;
  emailStatus: 'pending' | 'sent' | 'queued_outbox' | 'failed';
  metaEventId?: string;
}

export interface CreateOrderResponse {
  ok: boolean;
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  reference: string;
  productTitle: string;
  productDescription: string;
  amountInr: number;
  metaEventId?: string;
  prefill: {
    name: string;
    email: string;
    contact?: string;
  };
}

export interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', cb: (response: RazorpayFailureResponse) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let scriptPromise: Promise<boolean> | null = null;

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => {
        scriptPromise = null;
        resolve(false);
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export async function fetchPaymentConfig(): Promise<{ configured: boolean; keyId: string | null }> {
  try {
    const res = await fetch('/api/payments/config', { method: 'GET' });
    if (!res.ok) return { configured: false, keyId: null };
    const data = (await res.json()) as { configured?: boolean; keyId?: string | null };
    return {
      configured: Boolean(data.configured && data.keyId),
      keyId: data.keyId ?? null,
    };
  } catch {
    return { configured: false, keyId: null };
  }
}

export function isSafeDownloadPath(path: string | undefined): path is string {
  return typeof path === 'string' && path.startsWith('/api/downloads/') && path.length > 16;
}
