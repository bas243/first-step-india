import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getWhatsAppHref, isCheckoutUrlConfigured } from '../utils/validation';
import { triggerSamplePdfDownload } from '../utils/download';
import { trackEvent } from '../utils/analytics';
import { SuccessTick } from '../components/ui/Primitives';

/* /checkout/success (noindex) */
export function CheckoutSuccessPage() {
  const trackedRef = useRef(false);
  const waHref = getWhatsAppHref(
    SITE_CONFIG.whatsappNumber,
    'Hi, I just completed payment for the Interview Mastery Book and need help with my download.'
  );

  useEffect(() => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      trackEvent('purchase', {
        item_id: 'fresher-interview-question-bank',
        value_inr: SITE_CONFIG.flagshipPriceInr,
      });
    }
  }, []);

  const handleDownload = () => {
    if (SITE_CONFIG.flagshipPdfUrl) {
      window.open(SITE_CONFIG.flagshipPdfUrl, '_blank', 'noopener,noreferrer');
    } else {
      // Fallback sample file until protected server delivery is wired with Razorpay keys
      triggerSamplePdfDownload();
    }
  };

  return (
    <div className="bg-[#F7FAF8] pt-32 pb-24 min-h-[80vh]">
      <div className="container-shell max-w-2xl">
        <div className="question-card bg-white p-8 sm:p-11 text-center">
          <div className="flex justify-center">
            <SuccessTick size={64} />
          </div>

          <p className="type-label mt-6 text-[#10905A]">Payment confirmed</p>
          <h1 className="type-h1 mt-2 text-[#0F1F1A]">
            Thank you — your guide is ready.
          </h1>
          <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-[#5B6B64]">
            Tap below to download your PDF directly. A backup copy is also emailed within {SITE_CONFIG.refundTimeline.emailDeliveryMinutes} minutes (please check Spam or Promotions if you do not see it).
          </p>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="btn-primary w-full max-w-sm justify-center"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download your PDF</span>
            </button>
            {!SITE_CONFIG.flagshipPdfUrl && (
              <p className="text-[11px] text-[#5B6B64]">
                Owner note: currently downloading the preview sample until <code>flagshipPdfUrl</code> is set in <code>src/config/site.ts</code>.
              </p>
            )}
          </div>

          {/* 3-step first actions */}
          <div className="mt-10 grid gap-4 border-t border-[#0F1F1A]/10 pt-8 text-left sm:grid-cols-3">
            {[
              { step: '01', text: 'Save the PDF inside your phone Files or Google Drive.' },
              { step: '02', text: 'Read Section 01 today and write your 60-second intro.' },
              { step: '03', text: 'Follow the 14-day plan and Story Bank worksheet.' },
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
            Used the book?{' '}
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
  const configured = isCheckoutUrlConfigured(SITE_CONFIG.CHECKOUT_URL);
  const waHref = getWhatsAppHref(
    SITE_CONFIG.whatsappNumber,
    'Hi, my payment for the Interview Mastery Book did not go through.'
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
            If any amount was debited from your UPI app or bank, it is usually reversed automatically within a few working days. You can safely try again below or reach us with your reference ID.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {configured ? (
              <a
                href={SITE_CONFIG.CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>Try payment again</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <Link to="/products/fresher-interview-question-bank" className="btn-primary">
                <span>Back to guide page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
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
