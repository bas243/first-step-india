import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../../config/site';
import { getProductBySlug } from '../../data/products';
import { formatInr, isValidEmail } from '../../utils/validation';
import {
  loadRazorpayCheckoutScript,
  type CreateOrderResponse,
  type VerifiedOrderState,
} from '../../utils/razorpay';
import { trackEvent } from '../../utils/analytics';

interface CheckoutModalProps {
  open: boolean;
  productId: string | null;
  onClose: () => void;
}

export function CheckoutModal({ open, productId, onClose }: CheckoutModalProps) {
  const navigate = useNavigate();
  const product = productId ? getProductBySlug(productId) : null;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setError(null);
      setSubmitting(false);
      setVerifying(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !verifying) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, verifying, onClose]);

  if (!open || !product) return null;

  const priceInr = product.priceInr ?? SITE_CONFIG.flagshipPriceInr;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address so we can send your download link.');
      return;
    }

    setSubmitting(true);
    trackEvent('begin_checkout', { item_id: product.id, price_inr: priceInr });

    try {
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          customerName: trimmedName,
          customerEmail: trimmedEmail,
          customerPhone: trimmedPhone || undefined,
        }),
      });

      const orderJson = (await orderRes.json().catch(() => ({}))) as Partial<CreateOrderResponse> &
        Partial<VerifiedOrderState> & {
          freeOrder?: boolean;
          error?: string;
        };

      if (!orderRes.ok) {
        setError(orderJson.error || 'Could not start checkout right now. Please try again.');
        setSubmitting(false);
        return;
      }

      // Server-side ₹0 free test order — skip Razorpay and go straight to success
      if (orderJson.freeOrder && orderJson.downloadPath) {
        onClose();
        navigate('/checkout/success', {
          state: {
            verifiedOrder: {
              orderRef: orderJson.orderRef!,
              paymentId: orderJson.paymentId || 'FREE_TEST',
              productId: orderJson.productId || product.id,
              productSlug: orderJson.productSlug || product.slug,
              productTitle: orderJson.productTitle || product.title,
              amountInr: 0,
              customerEmail: orderJson.customerEmail || trimmedEmail,
              downloadPath: orderJson.downloadPath,
              downloadReady: Boolean(orderJson.downloadReady),
              emailStatus: orderJson.emailStatus || 'queued_outbox',
            } satisfies VerifiedOrderState,
          },
        });
        return;
      }

      const scriptLoaded = await loadRazorpayCheckoutScript();
      if (!orderJson.orderId || !orderJson.keyId) {
        setError(orderJson.error || 'Could not start payment right now. Please try again.');
        setSubmitting(false);
        return;
      }

      if (!scriptLoaded || !window.Razorpay) {
        setError('Payment window could not load. Please check your internet connection and try again.');
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderJson.keyId,
        amount: orderJson.amount!,
        currency: orderJson.currency || 'INR',
        name: SITE_BRAND_LABEL,
        description: orderJson.productTitle || product.title,
        order_id: orderJson.orderId,
        prefill: {
          name: trimmedName,
          email: trimmedEmail,
          contact: trimmedPhone || undefined,
        },
        notes: {
          orderReference: orderJson.reference || '',
          productId: product.id,
        },
        theme: {
          color: '#0B3D2E',
        },
        handler: async (response) => {
          setVerifying(true);
          setError(null);
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json().catch(() => ({}))) as Partial<VerifiedOrderState> & {
              ok?: boolean;
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.ok || !verifyData.downloadPath) {
              setVerifying(false);
              setSubmitting(false);
              setError(
                verifyData.error ||
                  `Payment received (${response.razorpay_payment_id}), but we could not verify automatically. Please WhatsApp ${SITE_CONFIG.whatsappDisplay} with this payment ID.`
              );
              return;
            }

            onClose();
            navigate('/checkout/success', {
              state: {
                verifiedOrder: {
                  orderRef: verifyData.orderRef!,
                  paymentId: verifyData.paymentId!,
                  productId: verifyData.productId!,
                  productSlug: verifyData.productSlug!,
                  productTitle: verifyData.productTitle!,
                  amountInr: verifyData.amountInr!,
                  customerEmail: verifyData.customerEmail!,
                  downloadPath: verifyData.downloadPath!,
                  downloadReady: Boolean(verifyData.downloadReady),
                  emailStatus: verifyData.emailStatus || 'queued_outbox',
                } satisfies VerifiedOrderState,
              },
            });
          } catch {
            setVerifying(false);
            setSubmitting(false);
            setError(
              `Connection dropped while confirming payment (${response.razorpay_payment_id}). Please WhatsApp ${SITE_CONFIG.whatsappDisplay} with this ID.`
            );
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setSubmitting(false);
        setVerifying(false);
        onClose();
        navigate('/checkout/failed', {
          state: {
            productId: product.id,
            reason: resp?.error?.description || 'Payment was not completed.',
          },
        });
      });

      setSubmitting(false);
      rzp.open();
    } catch {
      setError('Could not connect to our server. Please check your connection and try again.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F1A]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting && !verifying) onClose();
      }}
    >
      <div className="question-card relative w-full max-w-md bg-white p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting || verifying}
          aria-label="Close checkout"
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5B6B64] hover:bg-[#F7FAF8] hover:text-[#0F1F1A] disabled:opacity-40"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <p className="type-label text-[#10905A]">Secure checkout</p>
        <h2
          id="checkout-modal-title"
          className="mt-1.5 font-display text-2xl font-bold text-[#0F1F1A]"
        >
          {product.title}
        </h2>
        <div className="mt-2 flex items-baseline gap-2 border-b border-[#0F1F1A]/10 pb-4">
          <span className="font-display text-2xl font-bold tabular-nums text-[#0B3D2E]">
            {formatInr(priceInr)}
          </span>
          <span className="text-xs text-[#5B6B64]">
            One-time · {SITE_CONFIG.taxesNote}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#0F1F1A]">
              Your name
            </label>
            <input
              id="checkout-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] px-3.5 text-sm text-[#0F1F1A] outline-none transition-colors focus:border-[#0B3D2E] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="checkout-email" className="block text-xs font-semibold text-[#0F1F1A]">
              Email for backup download link
            </label>
            <input
              id="checkout-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] px-3.5 text-sm text-[#0F1F1A] outline-none transition-colors focus:border-[#0B3D2E] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#0F1F1A]">
              WhatsApp / phone <span className="font-normal text-[#5B6B64]">(optional)</span>
            </label>
            <input
              id="checkout-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] px-3.5 text-sm text-[#0F1F1A] outline-none transition-colors focus:border-[#0B3D2E] focus:bg-white"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || verifying}
            className="btn-primary w-full justify-center disabled:opacity-60"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {verifying
                ? 'Confirming payment…'
                : submitting
                  ? priceInr === 0
                    ? 'Creating test order…'
                    : 'Opening Razorpay…'
                  : priceInr === 0
                    ? 'Get free test download'
                    : `Continue to pay ${formatInr(priceInr)}`}
            </span>
          </button>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#5B6B64]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10905A]" aria-hidden="true" />
            <span>
              {priceInr === 0
                ? 'Testing mode (₹ 0): skips Razorpay and runs the exact same order, signed download link, and email delivery flow.'
                : 'UPI, debit/credit cards and net banking processed securely by Razorpay. We never store your UPI PIN or card details.'}
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
