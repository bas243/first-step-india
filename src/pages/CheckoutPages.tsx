import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getWhatsAppHref, formatInr } from '../utils/validation';
import { isSafeDownloadPath, type VerifiedOrderState } from '../utils/razorpay';
import { triggerSamplePdfDownload } from '../utils/download';
import { trackEvent } from '../utils/analytics';
import { useBuyAction } from '../components/layout/Layout';
import { SuccessTick } from '../components/ui/Primitives';

interface SuccessLocationState {
  verifiedOrder?: VerifiedOrderState;
}

interface FailedLocationState {
  productId?: string;
  reason?: string;
}

/* /checkout/success (noindex) */
export function CheckoutSuccessPage() {
  const location = useLocation();
  const state = (location.state as SuccessLocationState | null) || null;
  const verifiedOrder = state?.verifiedOrder;
  const hasVerifiedDownload =
    Boolean(verifiedOrder) && isSafeDownloadPath(verifiedOrder?.downloadPath);
  const trackedRef = useRef(false);

  const waHref = getWhatsAppHref(
    SITE_CONFIG.whatsappNumber,
    verifiedOrder
      ? `Hi, I just completed payment (${verifiedOrder.orderRef} / ${verifiedOrder.paymentId}) for ${verifiedOrder.productTitle} and need help with my download.`
      : 'Hi, I just completed payment for my First Step India guide and need help with my download.'
  );

  useEffect(() => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      trackEvent(
        'purchase',
        {
          item_id: verifiedOrder?.productId || 'fresher-interview-question-bank',
          value_inr: verifiedOrder?.amountInr || SITE_CONFIG.flagshipPriceInr,
        },
        verifiedOrder?.orderRef
          ? { eventID: verifiedOrder.metaEventId || `purchase_${verifiedOrder.orderRef}` }
          : undefined
      );
    }
  }, [verifiedOrder]);

  const handleFallbackDownload = () => {
    triggerSamplePdfDownload();
  };

  return (
    <div className="bg-[#F7FAF8] pt-32 pb-24 min-h-[80vh]">
      <div className="container-shell max-w-2xl">
        <div className="question-card bg-white p-8 sm:p-11 text-center">
          <div className="flex justify-center">
            <SuccessTick size={64} />
          </div>

          <p className="type-label mt-6 text-[#10905A]">
            {verifiedOrder ? 'Payment verified' : 'Payment confirmed'}
          </p>
          <h1 className="type-h1 mt-2 text-[#0F1F1A]">
            {verifiedOrder
              ? `Thank you — your ${verifiedOrder.productTitle} is ready.`
              : 'Thank you — your guide is ready.'}
          </h1>
          <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-[#5B6B64]">
            {verifiedOrder ? (
              verifiedOrder.emailStatus === 'sent' ? (
                <>
                  A backup copy has been emailed to{' '}
                  <strong className="text-[#0F1F1A]">{verifiedOrder.customerEmail}</strong>{' '}
                  (please check Spam or Promotions if you do not see it within {SITE_CONFIG.refundTimeline.emailDeliveryMinutes} minutes).
                </>
              ) : (
                <>
                  Please download and save your guide right below. Our automatic backup email to{' '}
                  <strong className="text-[#0F1F1A]">{verifiedOrder.customerEmail}</strong>{' '}
                  could not be delivered right now — keep your order reference below or message us on WhatsApp if you ever need a fresh copy.
                </>
              )
            ) : (
              <>
                Tap below to download your preview copy, or open the verified download link sent to your email within{' '}
                {SITE_CONFIG.refundTimeline.emailDeliveryMinutes} minutes.
              </>
            )}
          </p>

          {verifiedOrder && (
            <div className="mx-auto mt-6 grid max-w-md gap-2 rounded-xl border border-[#0F1F1A]/10 bg-[#F7FAF8] px-4 py-3 text-left text-xs text-[#5B6B64]">
              <div className="flex items-center justify-between gap-4">
                <span>Order reference</span>
                <span className="font-semibold tabular-nums text-[#0F1F1A]">
                  {verifiedOrder.orderRef}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Payment ID</span>
                <span className="font-semibold tabular-nums text-[#0F1F1A]">
                  {verifiedOrder.paymentId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Amount paid</span>
                <span className="font-semibold tabular-nums text-[#0F1F1A]">
                  {formatInr(verifiedOrder.amountInr)}
                </span>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col items-center gap-3">
            {hasVerifiedDownload && verifiedOrder ? (
              verifiedOrder.downloadReady ? (
                <a
                  href={verifiedOrder.downloadPath}
                  className="btn-primary w-full max-w-sm justify-center"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download your guide</span>
                </a>
              ) : (
                <div className="max-w-sm rounded-xl border border-[#10905A]/25 bg-[#E8F5EE]/70 p-4 text-xs leading-relaxed text-[#0F1F1A]">
                  <p className="font-semibold text-[#0B3D2E]">
                    Payment verified — file link arriving shortly.
                  </p>
                  <p className="mt-1 text-[#5B6B64]">
                    Message us on WhatsApp or reply to your order email with reference{' '}
                    <strong>{verifiedOrder.orderRef}</strong> for immediate delivery.
                  </p>
                </div>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleFallbackDownload}
                  className="btn-primary w-full max-w-sm justify-center"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download sample PDF</span>
                </button>
                <p className="text-[11px] text-[#5B6B64]">
                  Preview page. Real buyers receive a personal expiring download link right after Razorpay payment verification.
                </p>
              </>
            )}
          </div>

          {/* 3-step first actions */}
          <div className="mt-10 grid gap-4 border-t border-[#0F1F1A]/10 pt-8 text-left sm:grid-cols-3">
            {[
              { step: '01', text: 'Save the file inside your phone Files or Google Drive.' },
              { step: '02', text: 'Start with the Quick Start section today.' },
              { step: '03', text: 'Follow the checklist before your next application or interview.' },
            ].map((item) => (
              <div key={item.step} className="rounded-xl bg-[#F7FAF8] p-4">
                <span className="font-display text-xs font-bold text-[#10905A]">{item.step}</span>
                <p className="mt-1 text-xs leading-relaxed text-[#0F1F1A]/85">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-5 text-xs text-[#5B6B64]">
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#0B3D2E] hover:text-[#10905A]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Need help on WhatsApp?</span>
              </a>
            ) : (
              <Link to="/contact" className="inline-flex items-center gap-1.5 font-semibold text-[#0B3D2E]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contact support</span>
              </Link>
            )}
            <Link to="/policies/delivery" className="underline underline-offset-2 hover:text-[#0B3D2E]">
              Delivery policy
            </Link>
          </div>

          <div className="mt-6 border-t border-[#0F1F1A]/8 pt-5 text-xs text-[#5B6B64]">
            Used the guide?{' '}
            <Link to="/reviews#submit" className="font-semibold text-[#0B3D2E] underline underline-offset-2 hover:text-[#10905A]">
              Tell us what you think.
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* /checkout/failed (noindex) */
export function CheckoutFailedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { razorpayConfigured, openCheckout } = useBuyAction();
  const state = (location.state as FailedLocationState | null) || null;
  const retryProductId = state?.productId || 'fresher-interview-question-bank';

  const waHref = getWhatsAppHref(
    SITE_CONFIG.whatsappNumber,
    'Hi, my payment for a First Step India guide did not go through.'
  );

  return (
    <div className="bg-[#F7FAF8] pt-32 pb-24 min-h-[80vh]">
      <div className="container-shell max-w-2xl">
        <div className="question-card bg-white p-8 sm:p-11 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F5EE] text-[#0B3D2E]">
            <RotateCcw className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="type-label mt-6 text-[#5B6B64]">Payment incomplete</p>
          <h1 className="type-h1 mt-2 text-[#0F1F1A]">
            No worries — your payment didn’t go through.
          </h1>
          <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-[#5B6B64]">
            {state?.reason ? `${state.reason} ` : ''}
            If any amount was debited from your UPI app or bank, it is usually reversed automatically within a few working days. You can safely try again below or reach us with your reference ID.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {razorpayConfigured ? (
              <button
                type="button"
                onClick={() => openCheckout(retryProductId)}
                className="btn-primary"
              >
                <span>Try payment again</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(`/products/${retryProductId}`)}
                className="btn-primary"
              >
                <span>Back to guide page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <Link to="/contact" className="btn-secondary">
              Contact support
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-5 border-t border-[#0F1F1A]/10 pt-6 text-xs text-[#5B6B64]">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0B3D2E] hover:text-[#10905A]"
              >
                Message us on WhatsApp
              </a>
            )}
            <Link to="/policies/refund-and-cancellation" className="underline underline-offset-2 hover:text-[#0B3D2E]">
              Refund policy
            </Link>
            <Link to="/faq" className="underline underline-offset-2 hover:text-[#0B3D2E]">
              Payment FAQ
            </Link>
            <Link to="/request" className="underline underline-offset-2 hover:text-[#0B3D2E]">
              Tell us what you need
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
